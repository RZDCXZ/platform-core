import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createAccessPolicy,
  createTtsModel,
  createVoice,
  deleteTtsModel,
  deleteVoice,
  TtsModel,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";
import { PalAppVoice, VoiceModule } from "src/voice";

import { mockUser } from "./factory/user";

describe("Voice (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let ttsModel: TtsModel;
  let voice: PalAppVoice;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-voice-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        VoiceModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    const ttsModelResp = await createTtsModel({
      body: {
        name: faker.person.fullName(),
        vendor: faker.person.fullName(),
        driver: faker.person.fullName(),
        parameter: JSON.stringify({}),
        secrets: "",
      },
    });
    ttsModel = ttsModelResp.data;

    const voiceResp = await createVoice({
      body: {
        name: faker.person.fullName(),
        ttsModelId: ttsModel.id,
        avatar: faker.image.avatar(),
        voicer: faker.person.fullName(),
        parameter: "{}",
        showcase: faker.string.sample(),
      },
    });
    voice = PalAppVoice.transToInstance(voiceResp.data);

    await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "NAMESPACE",
        resourceType: "VOICE",
        resource: voice.id,
        displayOrder: 1,
      },
    });
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteTtsModel({ path: { ttsModelId: ttsModel.id } });
      await deleteVoice({ path: { voiceId: voice.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List voices", async () => {
    // 获取声音列表
    const listVoiceResp = await request(app.getHttpServer())
      .get("/voices")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const voiceList1 = listVoiceResp.body;
    expect(voiceList1).toBeDefined();
    expect(voiceList1.length).toBeGreaterThanOrEqual(1);
  });

  it("Get voice", async () => {
    // 获取声音(成功)
    const voiceResp = await request(app.getHttpServer())
      .get(`/voices/${voice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const voiceFounded = voiceResp.body;
    expect(voiceFounded).toBeDefined();
    expect(JSON.stringify(voiceFounded)).toMatch(JSON.stringify(voice));
  });
});

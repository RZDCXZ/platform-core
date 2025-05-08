import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createPresetPrompt,
  deletePresetPrompt,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { PalAppPresetPrompt, PresetPromptModule } from "src/preset-prompt";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("Preset prompt (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let presetPrompt: PalAppPresetPrompt;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-preset-prompt-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        PresetPromptModule,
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

    const presetPromptResp = await createPresetPrompt({
      body: {
        title: faker.person.fullName(),
        prompt: faker.lorem.sentence(),
      },
    });
    presetPrompt = PalAppPresetPrompt.transToInstance(presetPromptResp.data);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deletePresetPrompt({ path: { presetPromptId: presetPrompt.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List preset prompts", async () => {
    // 获取声音预设提示词列表
    const listPresetPromptResp = await request(app.getHttpServer())
      .get("/preset-prompts")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const presetPromptList1 = listPresetPromptResp.body;
    expect(presetPromptList1).toBeDefined();
    expect(presetPromptList1.length).toBeGreaterThanOrEqual(1);
  });

  it("Get preset prompt", async () => {
    // 获取声音预设提示词(成功)
    const presetPromptResp = await request(app.getHttpServer())
      .get(`/preset-prompts/${presetPrompt.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const presetPromptFounded = presetPromptResp.body;
    expect(presetPromptFounded).toBeDefined();
    expect(JSON.stringify(presetPromptFounded)).toMatch(
      JSON.stringify(presetPrompt),
    );
  });
});

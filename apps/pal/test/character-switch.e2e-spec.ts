import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { omit } from "lodash";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import {
  Character,
  CharacterModule,
  CharacterService,
  CharacterType,
} from "src/character";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { LabelModule } from "src/label/label.module";
import { dayjs } from "src/lib/dayjs";
import { PresetPromptModule } from "src/preset-prompt";
import { TagModule } from "src/tag";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { TunedLLM, TunedLLMModule, TunedLLMService } from "src/tuned-llm";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("character-switch (e2e)", () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let virtualDeviceService: VirtualDeviceService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let tunedLLMService: TunedLLMService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;
  let tunedLLM: TunedLLM;
  let character: Character;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-character-switch-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        CharacterModule,
        VirtualDeviceModule,
        TtsModelModule,
        VoiceModule,
        TunedLLMModule,
        EventEmitterModule.forRoot(),
        TagModule,
        PresetPromptModule,
        DeviceLogModule,
        LabelModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    })
      .overrideProvider(DeviceLogBackupProcessor)
      .useFactory({
        factory: (service, queue) => {
          const processor = new DeviceLogBackupProcessor(service, queue);
          processor.onModuleInit = async () => {};
          return processor;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    characterService = moduleFixture.get<CharacterService>(CharacterService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    voice = await voiceService.create({
      name: "Test voice name",
      voicer: "Test voicer",
      ttsModelId: ttsModel.id,
      parameter: "Test voice parameter",
      showcase: "Test voice showcase",
    });
    tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: "tunedLLM-key",
    });
    character = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx", avatar: "https://picsum.photos/200" },
      animator: { name: "xxx", avatar: "https://picsum.photos/200" },
      bgColor: "xxx",
      portraitPhotoUrl: "xxx",
      story: "xxx",
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "aaaaaaaaaaaa",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      series: [123],
    });
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 切换角色
  it("Switch character", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: "character name",
      avatar: "character avatar",
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: "character story",
      child: {
        name: "Kid name",
        calcAge: 3,
        birthday: dayjs("2020-03-12").toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: "Relationship with kids",
      },
    });
    const switchCharacterResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        characterId: character.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(switchCharacterResp.statusCode).toBe(200);
    const vdUpdated = switchCharacterResp.body;
    expect(vdUpdated).toBeDefined();
    expect(
      JSON.stringify(omit(vdUpdated, ["updateAt", "characterId"])),
    ).toStrictEqual(
      JSON.stringify(omit(virtualDevice.toJSON(), ["updateAt", "characterId"])),
    );

    const characterUpdated = await request(app.getHttpServer())
      .get(`/characters/${character.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(characterUpdated.statusCode).toBe(200);
    const characterUpdatedBody = characterUpdated.body;
    expect(characterUpdatedBody).toBeDefined();
    expect(characterUpdatedBody.deviceNum).toBe(1);
  });
});

import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { delay } from "@repo/ts-utils/time";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { Label } from "src/label/entities/label.entity";
import { LabelModule } from "src/label/label.module";
import { dayjs } from "src/lib/dayjs";
import { PresetPromptModule } from "src/preset-prompt";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("virtual device multiple intelligence theory (e2e)", () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-virtual-device-mi-theory-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        VirtualDeviceModule,
        DeviceLogModule,
        TtsModelModule,
        VoiceModule,
        EventEmitterModule.forRoot(),
        PresetPromptModule,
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

    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);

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
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 更新 多元智慧理论依赖的维度数值
  it("update values on which the MI theory depends", async () => {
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

    const miTheory = {
      linguistic: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      logical: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      spatial: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      kinesthetic: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      musical: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      interpersonal: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      introspective: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      naturalistic: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      existential: faker.number.float({
        min: 0,
        max: 1,
        multipleOf: 0.01,
      }),
      calculationState: faker.string.alphanumeric(),
    };
    const updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}/@updateMiTheory`)
      .send(miTheory)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp.statusCode).toBe(200);
    const virtualDevice1 = updateResp.body;
    expect(virtualDevice1).toBeDefined();
    expect(virtualDevice1.miTheory).toStrictEqual(miTheory);
    await delay(1000);
    // 校验Log
    const logs = await deviceLogService.list({
      type: [DeviceLogType.VD_MIT_UPDATED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        mitScore: miTheory,
      }),
    );
  });
});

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
import { LabelModule } from "src/label/label.module";
import { dayjs } from "src/lib/dayjs";
import { PresetPromptModule } from "src/preset-prompt";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("virtual device epithet (e2e)", () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-virtual-device-epithet-e2e`;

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

  // 更新称号
  it("update values on which the epithet", async () => {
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

    const epithet = {
      title: "title",
      description: "description",
      calculationState: "test",
    };
    const updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}/@updateEpithet`)
      .send(epithet)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp.statusCode).toBe(200);
    const virtualDevice1 = updateResp.body;
    expect(virtualDevice1).toBeDefined();
    expect(virtualDevice1.epithet).toStrictEqual(epithet);
    await delay(1000);
    // 校验Log
    const logs = await deviceLogService.list({
      type: [DeviceLogType.VD_EPITHET_UPDATED],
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
        epithet,
      }),
    );
  });
});

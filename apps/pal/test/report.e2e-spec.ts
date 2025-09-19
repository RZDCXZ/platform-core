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
import { ReportModule, ReportStatus } from "src/report";
import { CreateReportDto } from "src/report/dto/create-report.dto";
import { SubscriptionModule } from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("create-report (e2e)", () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-report-create-e2e`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        VirtualDeviceModule,
        DeviceLogModule,
        TtsModelModule,
        VoiceModule,
        ReportModule,
        EventEmitterModule.forRoot(),
        PresetPromptModule,
        SubscriptionModule,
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
      .overrideProvider(PendingRenewSubscriptionProcessor)
      .useFactory({
        factory: (service, queue) => {
          const processor = new PendingRenewSubscriptionProcessor(
            service,
            queue,
          );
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

  afterAll(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("report manage", async () => {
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

    const mockReport: CreateReportDto = {
      title: "report title",
      subtitle: "report subtitle",
      virtualDeviceId: virtualDevice.id,
      startAt: dayjs().subtract(1, "week").toDate(),
      endAt: dayjs().toDate(),
      summary: [
        {
          title: "title_1",
          content: "content_1",
          color: "#ffffff",
        },
      ],
      dailyDuration: [
        {
          date: dayjs().startOf("week").toDate(),
          minutes: 100,
        },
        {
          date: dayjs().startOf("week").add(1, "d").toDate(),
          minutes: 200,
        },
        {
          date: dayjs().startOf("week").add(2, "d").toDate(),
          minutes: 300,
        },
        {
          date: dayjs().startOf("week").add(3, "d").toDate(),
          minutes: 400,
        },
        {
          date: dayjs().startOf("week").add(4, "d").toDate(),
          minutes: 500,
        },
        {
          date: dayjs().startOf("week").add(5, "d").toDate(),
          minutes: 600,
        },
        {
          date: dayjs().startOf("week").add(6, "d").toDate(),
          minutes: 700,
        },
      ],
      emotionStat: [
        {
          title: "angry",
          content: "",
          percent: 10,
          color: "#ffffff",
        },
        {
          title: "disgust",
          content: "",
          percent: 20,
          color: "#ffffff",
        },
        {
          title: "fear",
          content: "",
          percent: 30,
          color: "#ffffff",
        },
      ],
      highlightWord: [
        {
          word: "football",
          unicodeIcon: "⚽️",
          iconUrl: "",
          color: "#fffff",
          percent: 1.475,
        },
      ],
    };

    // 创建报告
    const createResp = await request(app.getHttpServer())
      .post("/reports")
      .send(mockReport)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const report = createResp.body;
    expect(report).toBeDefined();

    // 发布报告失败：状态错误
    await request(app.getHttpServer())
      .post(`/reports/${report.id}/@release`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    // 更新报告状态
    await request(app.getHttpServer())
      .patch(`/reports/${report.id}`)
      .send({
        status: ReportStatus.GENERATED,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 发布报告成功
    await request(app.getHttpServer())
      .post(`/reports/${report.id}/@release`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    await delay(1000);
    // 校验Log
    const logs = await deviceLogService.list({
      type: [DeviceLogType.VD_REPORT_CREATED],
      userId: user.id,
      _sort: "createAt",
    });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        reportId: report.id,
      }),
    );
  });
});

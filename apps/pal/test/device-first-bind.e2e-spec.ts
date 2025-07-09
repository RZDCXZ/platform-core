import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  createSession,
  OnlyToken,
  restrictToken,
} from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { delay, splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import {
  CharacterModule,
  CharacterService,
  CharacterType,
} from "src/character";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { OrderModule, OrderService } from "src/order";
import { PaymentModule, PaymentService } from "src/payment";
import {
  PlanChannel,
  PlanModule,
  PlanPeriod,
  PlanService,
  PlanType,
} from "src/plan";
import { PresetPromptModule } from "src/preset-prompt";
import { SubscriptionModule } from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { TagModule } from "src/tag";
import { TtsModelModule, TtsModelService } from "src/tts-model";
import { TunedLLMModule, TunedLLMService } from "src/tuned-llm";
import {
  VirtualDevice,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";
import { VoiceModule, VoiceService } from "src/voice";

import { generateSn, mockUser } from "./factory";

describe("device-first-bind (e2e)", () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let virtualDeviceService: VirtualDeviceService;
  let ttsModelService: TtsModelService;
  let tunedLLMService: TunedLLMService;
  let voiceService: VoiceService;
  let planService: PlanService;
  let orderService: OrderService;
  let paymentService: PaymentService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-device-first-bind-e2e`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        CharacterModule,
        VirtualDeviceModule,
        TtsModelModule,
        TunedLLMModule,
        VoiceModule,
        EventEmitterModule.forRoot(),
        PlanModule,
        OrderModule,
        PaymentModule,
        TagModule,
        PresetPromptModule,
        DeviceLogModule,
        SubscriptionModule,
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

    characterService = moduleFixture.get<CharacterService>(CharacterService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    planService = moduleFixture.get<PlanService>(PlanService);
    orderService = moduleFixture.get<OrderService>(OrderService);
    paymentService = moduleFixture.get<PaymentService>(PaymentService);
  });

  afterAll(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("bind device", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const token = userMocked.token;
    const key = userMocked.key;

    const ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    const voice = await voiceService.create({
      name: "xxx",
      ttsModelId: ttsModel.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    });
    const tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    });
    const character = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx" },
      animator: { name: "xxx" },
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    });
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.DEVICE_FIRST_BIND,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: "20",
      discountPrice: "18.9",
      firsttimePrice: "10.9",
      enableFirsttimePrice: true,
    });

    //App 创建虚拟设备
    const virtualDeviceResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        name: "virtual-one",
        avatar: "https://avatars.githubusercontent.com/u/96055434",
        uid: user.id,
        characterId: character.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice: VirtualDevice = virtualDeviceResp.body;
    expect(virtualDevice).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();
    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };
    const gearRes = await createProjectGear({
      path: {
        projectKeyOrId: settings.aiot.project.key,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid: user.id,
        key: gearRes.data.eid,
        client: gearRes.data.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    // 首次绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const virtualDeviceFirstBind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceFirstBind.gearId).toBeDefined();
    expect(virtualDeviceFirstBind.deviceSn).toBe(device.sn);

    const externalId = `${PlanChannel.DEVICE_FIRST_BIND}/${device.sn}`;

    // 查看order
    let orders = await orderService.list({
      externalId,
    });

    expect(orders.length).toBe(1);
    expect(orders[0].channel).toBe(PlanChannel.DEVICE_FIRST_BIND);
    expect(orders[0].planId).toBe(plan.id);
    await delay(1000);
    // 查看payment
    let payments = await paymentService.list({
      orderId: orders[0].id,
    });

    expect(payments.length).toBe(1);
    expect(payments[0].planId).toBe(plan.id);

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 再次绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 查看order, 不增加
    orders = await orderService.list({
      externalId,
    });

    expect(orders.length).toBe(1);
    expect(orders[0].channel).toBe(PlanChannel.DEVICE_FIRST_BIND);
    expect(orders[0].planId).toBe(plan.id);

    // 查看payment, 不增加
    payments = await paymentService.list({
      orderId: orders[0].id,
    });

    expect(payments.length).toBe(1);
    expect(payments[0].planId).toBe(plan.id);
  });
});

import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { createSession } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { delay, splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import { CampaignModule, CampaignService } from "src/campaign";
import {
  CharacterModule,
  CharacterService,
  CharacterType,
} from "src/character";
import { errCodes } from "src/common";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  DeviceGiftCard,
  DeviceGiftCardModule,
  DeviceGiftCardService,
} from "src/device-gift-card";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { MembershipModule } from "src/membership";
import { RedeemByCodeDto } from "src/membership/dto/redeem-by-code.dto";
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
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";
import { VoiceModule, VoiceService } from "src/voice";

import { generateSn, mockUser } from "./factory";

describe("redeem by code (e2e)", () => {
  let app: INestApplication;
  let uid: string;
  let token: string;
  let virtualDeviceService: VirtualDeviceService;
  let planService: PlanService;
  let deviceGiftCard: DeviceGiftCard;
  let deviceGiftCardService: DeviceGiftCardService;
  let campaignService: CampaignService;
  let characterService: CharacterService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let tunedLLMService: TunedLLMService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-redeem-by-code-e2e`;

  const mockDeviceGiftCard = async (
    code: string,
    expireAt: Date,
    campaignExpireAt?: Date,
  ) => {
    const plan = await planService.create({
      name: "device gift card",
      channelItems: [
        {
          channel: PlanChannel.DEVICE_GIFT_CARD,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: "10",
      discountPrice: "9",
      firsttimePrice: "8",
      enableFirsttimePrice: false,
    });
    const campaign = await campaignService.create({
      gtmLabels: ["App store"],
      name: "redeem by code",
      expireAt: campaignExpireAt ?? expireAt,
      planId: plan.id,
      quantity: 5,
    });
    deviceGiftCard = await deviceGiftCardService.create(
      {
        code,
        tags: ["device gift card"],
        campaignId: campaign.id,
      },
      expireAt,
    );
    return deviceGiftCard;
  };

  const mockVirtualDevice = async () => {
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
    const virtualDevice = await virtualDeviceService.create({
      name: "virtual-one",
      avatar: "https://avatars.githubusercontent.com/u/96055434",
      uid: uid,
      characterId: character.id,
    });
    return virtualDevice;
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        PlanModule,
        VoiceModule,
        TtsModelModule,
        TunedLLMModule,
        CampaignModule,
        CharacterModule,
        VirtualDeviceModule,
        DeviceLogModule,
        EventEmitterModule.forRoot(),
        DeviceGiftCardModule,
        MembershipModule,
        TagModule,
        PresetPromptModule,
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

    planService = moduleFixture.get<PlanService>(PlanService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);
    campaignService = moduleFixture.get<CampaignService>(CampaignService);
    characterService = moduleFixture.get<CharacterService>(CharacterService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    deviceGiftCardService = moduleFixture.get<DeviceGiftCardService>(
      DeviceGiftCardService,
    );

    const userMocked = await mockUser(true);
    token = userMocked.token;

    const dgcUserMocked = await mockUser(true);
    uid = dgcUserMocked.user.id;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("Device gift card not found", async () => {
    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: "123",
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
      message: "Device gift card not found.",
      details: [
        {
          field: "code",
          message: "The device gift card with code 123 was not found.",
        },
      ],
    });
  });

  it("Device gift card has expired", async () => {
    deviceGiftCard = await mockDeviceGiftCard("111111", faker.date.past());

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: deviceGiftCard.code,
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.DEVICE_GIFT_CARD_EXPIRED,
      message: "Device gift card has expired.",
      details: [
        {
          field: "code",
          message: `The device gift card with code ${deviceGiftCard.code} has expired.`,
        },
      ],
    });
  });

  it("Device gift card has been used.", async () => {
    deviceGiftCard = await mockDeviceGiftCard("111111", faker.date.future());
    await deviceGiftCardService.updateByRedeem(deviceGiftCard.id, {
      sn: generateSn(),
    });

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: deviceGiftCard.code,
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.DEVICE_GIFT_CARD_ALREADY_USED,
      message: "Device gift card has been used.",
      details: [
        {
          field: "code",
          message: `The device gift card with code ${deviceGiftCard.code} has been used.`,
        },
      ],
    });
  });

  it("Redeemable virtual device not found (No available virtual device).", async () => {
    deviceGiftCard = await mockDeviceGiftCard("111111", faker.date.future());

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: deviceGiftCard.code,
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.REDEEMABLE_VIRTUAL_DEVICE_NOT_FOUND,
      message: "Redeemable virtual device not found.",
      details: [
        {
          field: "uid",
          message: `Redeemable virtual device with uid ${uid} not found.`,
        },
      ],
    });
  });

  it("Redeemable virtual device not found (All virtual devices has been redeemed).", async () => {
    const virtualDevice = await mockVirtualDevice();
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
    const gear = gearRes.data;

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    await virtualDeviceService.bindDevice(virtualDevice.id, device.eid);

    const deviceGiftCard1 = await mockDeviceGiftCard(
      "111111",
      faker.date.future(),
    );
    const deviceGiftCard2 = await mockDeviceGiftCard(
      "222222",
      faker.date.future(),
    );
    await deviceGiftCardService.updateByRedeem(deviceGiftCard2.id, {
      sn: device.sn,
    });

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: deviceGiftCard1.code,
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.REDEEMABLE_VIRTUAL_DEVICE_NOT_FOUND,
      message: "Redeemable virtual device not found.",
      details: [
        {
          field: "uid",
          message: `Redeemable virtual device with uid ${uid} not found.`,
        },
      ],
    });
  });

  it("Successfully redeem by code", async () => {
    const virtualDevice = await mockVirtualDevice();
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

    const gear = gearRes.data;
    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });
    await virtualDeviceService.bindDevice(virtualDevice.id, device.eid);
    deviceGiftCard = await mockDeviceGiftCard("111111", faker.date.future());
    await request(app.getHttpServer())
      .post("/memberships/@redeemByCode")
      .send({
        code: deviceGiftCard.code,
        uid,
      } as RedeemByCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    // @redeemByCode会创建ONE_TIME类型的plan，之后创建订单，触发ORDER_CREATED事件，创建payment，触发MEMBERSHIP_RENEWED事件，需要等待一段时间
    await delay(2000);

    const updatedCard = await deviceGiftCardService.get(deviceGiftCard.id);
    expect(updatedCard.uid).toMatch(uid);
    expect(updatedCard.useAt).toBeDefined();
    expect(updatedCard.sn).toMatch(device.sn);
    expect(updatedCard.virtualDevice.id).toMatch(virtualDevice.id);
    expect(updatedCard.orders).toHaveLength(5);
  });
});

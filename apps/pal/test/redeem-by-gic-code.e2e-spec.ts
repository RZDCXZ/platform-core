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
import { CharacterModule } from "src/character";
import { errCodes } from "src/common";
import { settings } from "src/config";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import {
  GeneralCampaignModule,
  GeneralCampaignService,
} from "src/general-campaign";
import { GiftCard, GiftCardModule, GiftCardService } from "src/gift-card";
import { LabelModule } from "src/label/label.module";
import { MembershipModule } from "src/membership";
import { RedeemByGicCodeDto } from "src/membership/dto/redeem-by-gic-code.dto";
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
import { TtsModelModule } from "src/tts-model";
import { TunedLLMModule } from "src/tuned-llm";
import { VirtualDeviceModule } from "src/virtual-device";
import { VoiceModule } from "src/voice";

import { mockUser } from "./factory";

describe("redeem by gic code (e2e)", () => {
  let app: INestApplication;
  let uid: string;
  let token: string;
  let planService: PlanService;
  let giftCard: GiftCard;
  let giftCardService: GiftCardService;
  let generalCampaignService: GeneralCampaignService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-redeem-by-gic-code-e2e`;

  const mockGiftCard = async (
    code: string,
    expireAt: Date,
    isActive = true,
    campaignExpireAt?: Date,
  ) => {
    const plan = await planService.create({
      name: "gift card",
      channelItems: [
        {
          channel: PlanChannel.GIFT_CARD,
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
    const campaign = await generalCampaignService.create({
      gtmLabels: ["Gift card"],
      name: `redeem by gic code ${faker.string.alphanumeric(6)}`,
      expireAt: campaignExpireAt ?? expireAt,
      planId: plan.id,
      quantity: 5,
    });
    giftCard = await giftCardService.create(
      {
        code,
        tags: ["gift card"],
        generalCampaign: campaign.id,
        deviceSellerId: faker.string.uuid(),
        deviceMfrId: faker.string.uuid(),
        week: "2024-W48",
        isActive,
      },
      expireAt,
    );
    return giftCard;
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
        GeneralCampaignModule,
        CharacterModule,
        VirtualDeviceModule,
        DeviceLogModule,
        EventEmitterModule.forRoot(),
        GiftCardModule,
        MembershipModule,
        TagModule,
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

    planService = moduleFixture.get<PlanService>(PlanService);
    generalCampaignService = moduleFixture.get<GeneralCampaignService>(
      GeneralCampaignService,
    );
    giftCardService = moduleFixture.get<GiftCardService>(GiftCardService);

    const userMocked = await mockUser(true);
    token = userMocked.token;

    const gicUserMocked = await mockUser(true);
    uid = gicUserMocked.user.id;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  it("Gift card not found", async () => {
    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: "123",
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.GIFT_CARD_NOT_FOUND,
      message: "Gift card not found.",
      details: [
        {
          field: "code",
          message: "The gift card with code 123 was not found.",
        },
      ],
    });
  });

  it("Gift card is inactive", async () => {
    giftCard = await mockGiftCard("111111", faker.date.future(), false);

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: giftCard.code,
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.GIFT_CARD_INACTIVE,
      message: "Gift card is inactive.",
      details: [
        {
          field: "code",
          message: `The gift card with code ${giftCard.code} is not active.`,
        },
      ],
    });
  });

  it("Gift card has expired (card)", async () => {
    giftCard = await mockGiftCard("111111", faker.date.past(), true);

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: giftCard.code,
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.GIFT_CARD_EXPIRED,
      message: "Gift card has expired.",
      details: [
        {
          field: "code",
          message: `The gift card with code ${giftCard.code} has expired.`,
        },
      ],
    });
  });

  it("Gift card has expired (campaign)", async () => {
    giftCard = await mockGiftCard(
      "111111",
      faker.date.future(),
      true,
      faker.date.past(),
    );

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: giftCard.code,
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.GIFT_CARD_EXPIRED,
      message: "Gift card has expired.",
      details: [
        {
          field: "code",
          message: `The gift card with code ${giftCard.code} has expired.`,
        },
      ],
    });
  });

  it("Gift card has been used", async () => {
    giftCard = await mockGiftCard("111111", faker.date.future(), true);
    await giftCardService.updateByRedeem(giftCard.id, {
      uid,
      useAt: new Date(),
    });

    const resp = await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: giftCard.code,
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    expect(resp.body).toMatchObject({
      code: errCodes.GIFT_CARD_ALREADY_USED,
      message: "Gift card has been used.",
      details: [
        {
          field: "code",
          message: `The gift card with code ${giftCard.code} has been used.`,
        },
      ],
    });
  });

  it("Successfully redeem by gic code", async () => {
    giftCard = await mockGiftCard("111111", faker.date.future(), true);

    await request(app.getHttpServer())
      .post("/memberships/@redeemByGicCode")
      .send({
        code: giftCard.code,
        uid,
      } as RedeemByGicCodeDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 等待异步事件完成
    await delay(2000);

    const updatedCard = await giftCardService.getByIdOrCode(giftCard.id);
    expect(updatedCard.uid).toMatch(uid);
    expect(updatedCard.useAt).toBeDefined();
    expect(updatedCard.orders).toHaveLength(5);
  });
});

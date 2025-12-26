import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Campaign, CampaignSchema, CampaignService } from "src/campaign";
import { settings } from "src/config";
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
  DeviceGiftCardService,
} from "src/device-gift-card";
import { DeviceLogService } from "src/device-log";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { dayjs } from "src/lib/dayjs";
import {
  Membership,
  MembershipSchema,
  MembershipService,
} from "src/membership";
import { Order, OrderSchema, OrderService } from "src/order";
import { PaymentService } from "src/payment";
import { Plan, PlanChannel, PlanSchema, PlanService } from "src/plan";
import { UserService } from "src/user";
import { VirtualDeviceService } from "src/virtual-device/virtual-device.service";

import { CreateSubscriptionDto } from "./dto/create-subscription.dto";
import {
  Subscription,
  SubscriptionSchema,
} from "./entities/subscription.entity";
import { SubscriptionService } from "./subscription.service";

const mockSubscription = (): CreateSubscriptionDto => ({
  uid: new ObjectId().toString(),
  planId: new ObjectId().toString(),
  nextRenewAt: dayjs().add(1, "month").toDate(),
  channel: PlanChannel.TEST,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-subscription-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("SubscriptionService", () => {
  let subscriptionService: SubscriptionService;
  let planService: PlanService;

  let mongoConnection: Connection;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let membershipModel: Model<Membership>;
  let campaignModel: Model<Campaign>;
  let dgcModel: Model<DeviceGiftCard>;
  let orderModel: Model<Order>;

  const uid = new ObjectId().toString();

  const mockPayment = () => ({
    uid,
    subscription: {
      uid: "6699ca86a0c47321ad2c70b6",
      plan: {
        name: "test_plan",
        channels: ["DEVICE_GIFT_CARD"],
        channelItems: [
          {
            channel: "DEVICE_GIFT_CARD",
            config: "config",
          },
        ],
        type: "SUBSCRIPTION",
        period: "MONTH",
        discountPrice: "8.8",
        enableFirsttimePrice: false,
        createAt: "2024-07-19T02:08:06.238Z",
        updateAt: "2024-07-19T02:08:06.253Z",
        id: "6699ca86a0c47321ad2c711a",
      },
      renewCount: 0,
      paidTotal: "0",
      status: "CREATED",
      channel: "DEVICE_GIFT_CARD",
      externalId: "DEVICE_GIFT_CARD/6699ca86a0c47321ad2c711e",
      createAt: "2024-07-19T02:08:06.253Z",
      updateAt: "2024-07-19T02:08:06.253Z",
      id: "6699ca86a0c47321ad2c7124",
    },
    planId: "6699c9e27afe0d3b5e9b0a66",
    orderCreateAt: "2024-07-19T02:05:22.577Z",
    txn: "1",
    purchaseAt: "2024-07-19T02:05:22.580Z",
    channel: "DEVICE_GIFT_CARD",
    createAt: "2024-07-19T02:05:22.583Z",
    updateAt: "2024-07-19T02:05:22.583Z",
    id: "6699c9e27afe0d3b5e9b0a6d",
  });

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);
    subscriptionModel = mongoConnection.model<Subscription>(
      Subscription.name,
      SubscriptionSchema,
    );
    membershipModel = mongoConnection.model<Membership>(
      Membership.name,
      MembershipSchema,
    );
    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );
    dgcModel = mongoConnection.model<DeviceGiftCard>(
      DeviceGiftCard.name,
      DeviceGiftCardSchema,
    );
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getModelToken(Subscription.name),
          useValue: subscriptionModel,
        },
        {
          provide: getQueueToken("pending-renew-subscription-actions"),
          useValue: {
            add: jest.fn(),
          },
        },
        PlanService,
        {
          provide: getModelToken(Plan.name),
          useValue: planModel,
        },
        MembershipService,
        {
          provide: getModelToken(Membership.name),
          useValue: membershipModel,
        },
        CampaignService,
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
        DeviceGiftCardService,
        {
          provide: getModelToken(DeviceGiftCard.name),
          useValue: dgcModel,
        },
        OrderService,
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
        },
        {
          provide: PaymentService,
          useValue: {
            create: jest.fn().mockResolvedValue(mockPayment()),
          },
        },
        UserService,
        {
          provide: DeviceLogService,
          useValue: {
            listByTimeline: jest.fn(),
          },
        },
        {
          provide: GearCheckInRecordService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: VirtualDeviceService,
          useValue: {
            getByGearId: jest.fn(),
          },
        },
        EventEmitter2,
      ],
    }).compile();

    subscriptionService = module.get<SubscriptionService>(SubscriptionService);
    planService = module.get<PlanService>(PlanService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "6699ca86a0c47321ad2c70b6",
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(subscriptionService).toBeDefined();
    expect(planService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createSubscription", () => {
    it("should create a subscription", async () => {
      const toBeCreated = mockSubscription();
      const subscription = await subscriptionService.create(toBeCreated);
      expect(subscription).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(subscription).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
        userScope: "scope",
      });
    });
  });

  describe("updateSubscription", () => {
    it("should update a subscription", async () => {
      const toBeCreated = mockSubscription();
      const subscription = await subscriptionService.create(toBeCreated);
      const updateDoc = { planId: new ObjectId().toString() };
      const updated = await subscriptionService.update(
        subscription.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      const { planId, ...rest } = updateDoc;
      expect(subscription).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
      });
    });
  });

  describe("listSubscription", () => {
    it("should list subscription", async () => {
      await subscriptionService.create(mockSubscription());
      await subscriptionService.create(mockSubscription());
      await subscriptionService.create(mockSubscription());
      const subscriptions = await subscriptionService.list({});
      expect(subscriptions).toBeDefined();
      expect(subscriptions).toHaveLength(3);
    });
  });

  describe("countSubscription", () => {
    it("should count subscription", async () => {
      await subscriptionService.create(mockSubscription());
      await subscriptionService.create(mockSubscription());
      await subscriptionService.create(mockSubscription());
      const count = await subscriptionService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getSubscription", () => {
    it("should get a subscription", async () => {
      const toBeCreated = mockSubscription();
      const subscription = await subscriptionService.create(toBeCreated);
      const found = await subscriptionService.get(subscription.id);
      expect(found).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(subscription).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
        userScope: "scope",
      });
    });
  });

  describe("deleteSubscription", () => {
    it("should delete a subscription", async () => {
      const toBeCreated = mockSubscription();
      const subscription = await subscriptionService.create(toBeCreated);
      const deleted = await subscriptionService.delete(subscription.id);
      expect(deleted).toBeDefined();
      const { planId, ...rest } = toBeCreated;
      expect(subscription).toMatchObject({
        ...rest,
        plan: await planService.get(planId),
        userScope: "scope",
      });
    });
  });
});

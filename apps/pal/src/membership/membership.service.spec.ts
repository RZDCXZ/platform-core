import { faker } from "@faker-js/faker";
import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { Campaign, CampaignSchema, CampaignService } from "src/campaign";
import { settings } from "src/config";
import { JOB_COMPLIANCE_CHECK_DEVICE_LOG } from "src/config/constants";
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
  DeviceGiftCardService,
} from "src/device-gift-card";
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupService } from "src/device-log/device-log-backup.service";
import { DeviceLogComplianceService } from "src/device-log/device-log-compliance.service";
import {
  DeviceLogBackup,
  DeviceLogBackupSchema,
} from "src/device-log/entities/device-log-backup.entity";
import {
  DeviceLog,
  DeviceLogSchema,
} from "src/device-log/entities/device-log.entity";
import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";
import { MembershipRenewedEvent } from "src/events";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { dayjs } from "src/lib/dayjs";
import { Order, OrderSchema, OrderService, OrderStatus } from "src/order";
import { Payment, PaymentSchema, PaymentService } from "src/payment";
import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanSchema,
  PlanService,
  PlanType,
} from "src/plan";
import {
  Subscription,
  SubscriptionSchema,
  SubscriptionService,
  SubscriptionStatus,
} from "src/subscription";
import { UserService } from "src/user";
import { VirtualDeviceService } from "src/virtual-device";

import { CreateMembershipDto } from "./dto/create-membership.dto";
import { FixGearEventsPointsDto } from "./dto/fix-gear-events-points.dto";
import { Membership, MembershipSchema } from "./entities/membership.entity";
import { MembershipService } from "./membership.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-membership-test`;

const mockMembership = (
  gtmLabels?: string[],
  uid?: string,
): CreateMembershipDto => ({
  gtmLabels: gtmLabels || [],
  uid: uid || "6711f5e3e7868fc9830285f5",
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  listProjectGears: jest.fn(),
}));

describe("MembershipService", () => {
  let membershipService: MembershipService;
  let orderService: OrderService;
  let paymentService: PaymentService;
  let subscriptionService: SubscriptionService;
  let planService: PlanService;

  let mongoConnection: Connection;
  let membershipModel: Model<Membership>;

  // Track created check-in records to prevent duplicates across tests
  let createdCheckInRecords: Set<string>;
  let orderModel: Model<Order>;
  let paymentModel: Model<Payment>;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let deviceGiftCardModel: Model<DeviceGiftCard>;
  let campaignModel: Model<Campaign>;
  let deviceLogModel: Model<DeviceLog>;
  let deviceLogBackupModel: Model<DeviceLogBackup>;
  let redisLruClient: RedisClientType;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    redisLruClient = createClient({
      database: 2,
      url: `redis://${settings.redisLru.host}`,
    });
    await redisLruClient.connect();

    membershipModel = mongoConnection.model<Membership>(
      Membership.name,
      MembershipSchema,
    );
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);
    paymentModel = mongoConnection.model<Payment>(Payment.name, PaymentSchema);
    subscriptionModel = mongoConnection.model<Subscription>(
      Subscription.name,
      SubscriptionSchema,
    );
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);
    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );
    deviceGiftCardModel = mongoConnection.model<DeviceGiftCard>(
      DeviceGiftCard.name,
      DeviceGiftCardSchema,
    );
    deviceLogModel = mongoConnection.model<DeviceLog>(
      DeviceLog.name,
      DeviceLogSchema,
    );
    deviceLogBackupModel = mongoConnection.model<DeviceLogBackup>(
      DeviceLogBackup.name,
      DeviceLogBackupSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembershipService,
        {
          provide: getModelToken(Membership.name),
          useValue: membershipModel,
        },
        PlanService,
        {
          provide: getModelToken(Plan.name),
          useValue: planModel,
        },
        OrderService,
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
        },
        PaymentService,
        {
          provide: getModelToken(Payment.name),
          useValue: paymentModel,
        },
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
        DeviceGiftCardService,
        {
          provide: getModelToken(DeviceGiftCard.name),
          useValue: deviceGiftCardModel,
        },
        CampaignService,
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
        UserService,
        DeviceLogService,
        DeviceLogBackupService,
        DeviceLogComplianceService,
        {
          provide: getQueueToken(JOB_COMPLIANCE_CHECK_DEVICE_LOG),
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: getModelToken(DeviceLogBackup.name),
          useValue: deviceLogBackupModel,
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        {
          provide: "REDIS_LRU_CLIENT",
          useValue: redisLruClient,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: redisLruClient,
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

    membershipService = module.get<MembershipService>(MembershipService);
    orderService = module.get<OrderService>(OrderService);
    paymentService = module.get<PaymentService>(PaymentService);
    subscriptionService = module.get<SubscriptionService>(SubscriptionService);
    planService = module.get<PlanService>(PlanService);

    const gearCheckInRecordService = module.get<GearCheckInRecordService>(
      GearCheckInRecordService,
    );
    const virtualDeviceService =
      module.get<VirtualDeviceService>(VirtualDeviceService);

    // Initialize the Set for tracking check-in records
    createdCheckInRecords = new Set<string>();

    // Mock VirtualDeviceService
    (virtualDeviceService.getByGearId as jest.Mock).mockImplementation(
      async (gearId) => ({
        id: "virtual-device-id",
        gearId,
        uid: "6711f5e3e7868fc9830285f5",
        characterId: "character-1",
        chatTopicId: "chat-topic-1",
      }),
    );

    // Mock GearCheckInRecordService to actually add points and track duplicates
    (gearCheckInRecordService.create as jest.Mock).mockImplementation(
      async (dto) => {
        // Create a unique key for this check-in record
        const checkInKey = `${dto.gearId}-${dayjs(dto.checkInAt).format("YYYY-MM-DD")}`;

        // Simulate duplicate key error if record already exists
        if (createdCheckInRecords.has(checkInKey)) {
          const error: any = new Error("E11000 duplicate key error");
          error.code = 11000;
          throw error;
        }

        // Mark this record as created
        createdCheckInRecords.add(checkInKey);

        // Get the virtual device to find the uid
        const device = await virtualDeviceService.getByGearId(dto.gearId);

        // Find the membership by uid and add points
        const membership = await membershipModel
          .findOne({ uid: device.uid })
          .exec();
        if (membership) {
          await membershipModel
            .findByIdAndUpdate(membership.id, {
              $inc: { pointBalance: settings.checkInPoint },
            })
            .exec();
        }
        return {
          created: {
            id: new ObjectId().toString(),
            gearId: dto.gearId,
            virtualDeviceId: "virtual-device-id",
            userId: membership?.uid || "6711f5e3e7868fc9830285f5",
            type: dto.type,
            checkInAt: dto.checkInAt,
          },
          virtualDevice: {
            id: "virtual-device-id",
            gearId: dto.gearId,
            uid: membership?.uid || "6711f5e3e7868fc9830285f5",
            characterId: "character-1",
            chatTopicId: "chat-topic-1",
          },
        };
      },
    );

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "6711f5e3e7868fc9830285f5",
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });

    (listProjectGears as jest.Mock).mockResolvedValue({
      data: [
        {
          sn: "4G08260002RC02J8",
        },
      ],
    });
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
    await redisLruClient.disconnect();
  });

  afterEach(async () => {
    await redisLruClient.flushDb();
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
    // Clear the mock state
    createdCheckInRecords.clear();
  });

  it("should be defined", () => {
    expect(membershipService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createMembership", () => {
    it("should create a membership", async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      expect(membership).toBeDefined();
      expect(membership.userScope).toBe("scope");
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe("updateMembership", () => {
    it("should update a membership", async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const updateDoc = {
        gtmLabels: [faker.commerce.productName()],
      };
      const updated = await membershipService.update(membership.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.userScope).toBe("scope");
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listMembership", () => {
    it("should list membership", async () => {
      await membershipService.create(mockMembership(undefined, "id_1"));
      await membershipService.create(mockMembership(undefined, "id_2"));
      await membershipService.create(mockMembership(undefined, "id_3"));
      const memberships = await membershipService.list({});
      expect(memberships).toBeDefined();
      expect(memberships).toHaveLength(3);
    });
  });

  describe("countMembership", () => {
    it("should count membership", async () => {
      await membershipService.create(mockMembership(undefined, "id_1"));
      await membershipService.create(mockMembership(undefined, "id_2"));
      await membershipService.create(mockMembership(undefined, "id_3"));
      const count = await membershipService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getMembership", () => {
    it("should get a membership", async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const found = await membershipService.get(membership.id);
      expect(found).toBeDefined();
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe("deleteMembership", () => {
    it("should delete a membership", async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const deleted = await membershipService.delete(membership.id);
      expect(deleted).toBeDefined();
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe("getOrCreate", () => {
    it("should get or create a membership by uid", async () => {
      const uid = mockMembership().uid;

      // only upsert with uid
      let membership = await membershipService.getOrCreate(
        {
          uid,
        },
        {
          uid,
          expiryUnixSec: dayjs().subtract(1, "day").unix(),
        },
      );

      expect(membership).toBeDefined();
      expect(membership.uid).toBe(uid);
      expect(membership.userScope).toBe("scope");
      expect(membership.expireAt).toBeDefined();
      expect(
        dayjs(membership.expireAt)
          .startOf("day")
          .diff(dayjs().startOf("day"), "days"),
      ).toBe(-1);

      // 第二次调用，修改字段，但是无效
      membership = await membershipService.getOrCreate(
        {
          uid,
        },
        {
          uid,
          expireAt: dayjs().add(1, "day").toDate(),
          gtmLabels: ["label1", "label2"],
        },
      );

      expect(membership).toBeDefined();
      expect(membership.uid).toBe(uid);
      expect(membership.expireAt).toBeDefined();
      expect(
        dayjs(membership.expireAt)
          .startOf("day")
          .diff(dayjs().startOf("day"), "days"),
      ).toBe(-1);
      expect(membership.gtmLabels.length).toBe(0);
    });
  });

  describe("renewMembership", () => {
    it("should renew a membership success with order", async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: "test",
        channelItems: [
          {
            channel,
            config: "sss",
          },
        ],
        type: PlanType.ONE_TIME,
        period: PlanPeriod.QUARTER,
        discountPrice: "20",
      };

      const plan = await planService.create(mPlan);

      const mOrder = {
        uid,
        planId: plan.id,
        channel,
      };

      const order = await orderService.create(mOrder);

      const mPayment = {
        uid,
        orderId: order.id,
        txn: new ObjectId().toString(),
        externalId: order.id,
        purchaseAt: new Date(),
        amount: plan.discountPrice,
        channel,
      };
      let payment = await paymentService.create(mPayment);

      const payload = new MembershipRenewedEvent(payment);

      await membershipService.renew(payload);

      // should create on renew
      const membership = await membershipService.getByUId(uid);
      expect(membership).toBeDefined();
      // compare expiration timestamp
      expect(
        Math.round(
          (membership.expiryUnixSec - new Date().getTime() / 1000) /
            (24 * 60 * 60),
        ),
      ).toBe(93);

      // should update payment
      payment = await paymentService.get(payment.id);
      const paymentData = JSON.parse(payment.data);
      expect(paymentData.extendSec - 93 * 24 * 60 * 60).toBe(0);
      expect(
        dayjs(paymentData.expireAtAfterPurchase).diff(
          membership.expireAt,
          "days",
        ),
      ).toBe(0);

      // should update order
      const newOrder = await orderService.get(order.id);

      expect(newOrder.status).toBe(OrderStatus.COMPLETED);
      expect(newOrder.purchaseAt).toEqual(payment.purchaseAt);
      expect(newOrder.channel).toBe(payment.channel);
    });

    it("should renew a membership success with subscription", async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: "test",
        channelItems: [
          {
            channel,
            config: "sss",
          },
        ],
        type: PlanType.SUBSCRIPTION,
        period: PlanPeriod.MONTH,
        discountPrice: "20",
      };

      const plan = await planService.create(mPlan);

      const mSubscription = {
        uid,
        planId: plan.id,
        nextRenewAt: dayjs().add(1, "day").toDate(),
        channel,
      };

      const subscription = await subscriptionService.create(mSubscription);

      const mPayment = {
        uid,
        subscriptionId: subscription.id,
        txn: new ObjectId().toString(),
        externalId: `${subscription.id}/1`,
        purchaseAt: new Date(),
        amount: plan.discountPrice,
        channel,
      };
      const payment = await paymentService.create(mPayment);

      await membershipService.renew(new MembershipRenewedEvent(payment));

      // should upsert membership
      const membership = await membershipService.getByUId(uid);
      expect(membership).toBeDefined();
      // expect(dayjs(membership.expireAt).endOf('day').diff(dayjs().endOf('day'), 'days')).toBe(31);

      // should update subscription
      const newSubscription = await subscriptionService.get(subscription.id);
      // 今天加上订阅周期天数再减若干小时，由于相差数毫秒，计算时会减去 1 小时
      expect(dayjs(newSubscription.nextRenewAt).diff(dayjs(), "h")).toBe(
        31 * 24 - settings.subscription.triggerBufferTime - 1,
      );
      expect(newSubscription.renewCount).toBe(1);
      expect(newSubscription.paidTotal).toBe(payment.amount);
      expect(newSubscription.channel).toBe(payment.channel);

      // should update payment
      const newPayment = await paymentService.get(payment.id);
      const paymentData = JSON.parse(newPayment.data);
      expect(paymentData.extendSec - 31 * 24 * 60 * 60).toBe(0);
      expect(
        dayjs(paymentData.expireAtAfterPurchase).diff(
          membership.expireAt,
          "days",
        ),
      ).toBe(0);
    });

    it("renewCount + 1 >= maximumRenewCount, should cancel subscription after renew", async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: "test",
        channelItems: [
          {
            channel,
            config: "sss",
          },
        ],
        type: PlanType.SUBSCRIPTION,
        period: PlanPeriod.MONTH,
        discountPrice: "20",
      };

      const plan = await planService.create(mPlan);

      const mSubscription = {
        uid,
        planId: plan.id,
        nextRenewAt: dayjs().add(1, "day").toDate(),
        channel,
        maximumRenewCount: 1,
      };

      const subscription = await subscriptionService.create(mSubscription);

      const mPayment = {
        uid,
        subscriptionId: subscription.id,
        txn: new ObjectId().toString(),
        externalId: `${subscription.id}/1`,
        purchaseAt: new Date(),
        amount: plan.discountPrice,
        channel,
      };
      const payment = await paymentService.create(mPayment);

      await membershipService.renew(new MembershipRenewedEvent(payment));

      const newSubscription = await subscriptionService.get(subscription.id);

      expect(newSubscription.status).toBe(SubscriptionStatus.CANCELLED);
    });
  });

  describe("pointBalance", () => {
    it("should add and subtract point for membership", async () => {
      const membership = await membershipService.create(
        mockMembership(undefined, "id_1"),
      );

      let result = await membershipService.addPoint(membership.id, {
        amount: 100,
      });
      expect(result.pointBalance).toBe(100);

      result = await membershipService.subtractPoint(membership.id, {
        amount: 50,
      });
      expect(result.pointBalance).toBe(50);
    });
  });

  describe("fixGearEventsPoints", () => {
    const testUid = "6711f5e3e7868fc9830285f5";

    const mockFixGearEventsPointsDto = (
      uid: string = testUid,
      daysAgo: number = 7,
    ): FixGearEventsPointsDto => ({
      start: dayjs.utc().subtract(daysAgo, "day").startOf("day").toISOString(),
      end: dayjs.utc().subtract(1, "day").startOf("day").toISOString(),
    });

    it("should be defined", () => {
      expect(membershipService.fixGearEventsPoints).toBeDefined();
    });

    it("should create membership if not exists and return it when same day", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );

      const dto: FixGearEventsPointsDto = {
        start: dayjs.utc().startOf("day").toISOString(),
        end: dayjs.utc().startOf("day").toISOString(), // 同一天，会产生一个 day
      };

      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      expect(result).toBeDefined();
      expect(result.uid).toBe(testUid);
    });

    it("should not add points when there are no AIOT logs", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto();

      // 不填充任何 AIOT 日志，所以不应该添加积分
      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      expect(result.pointBalance).toBe(initialBalance);
    });

    it("should add points when AIOT logs exist but no gear check-in points", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto(testUid, 2); // 测试 2 天

      // 填充真实的 AIOT 日志数据 - 2 天都有 AIOT 日志
      const day1 = dayjs.utc().subtract(2, "day").startOf("day");
      const day2 = dayjs.utc().subtract(1, "day").startOf("day");

      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day2.toDate(),
        updateAt: day2.toDate(),
      });

      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      // 应该添加 2 天的积分
      const expectedPoints = initialBalance + settings.checkInPoint * 2;
      expect(result.pointBalance).toBe(expectedPoints);
    });

    it("should not add points when gear check-in points already exist", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto(testUid, 1); // 测试 1 天
      const day1 = dayjs.utc().subtract(1, "day").startOf("day");

      // 填充 AIOT 日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      // 填充设备打卡积分日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.USER_POINT_ADDED,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        payload: JSON.stringify({
          type: UserPointUpdateType.GEAR_CHECK_IN,
          userId: testUid,
          amount: settings.checkInPoint,
        }),
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      // 不应该添加积分，因为已经有设备打卡积分
      expect(result.pointBalance).toBe(initialBalance);
    });

    it("should handle partial days with mixed scenarios", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto(testUid, 3); // 测试 3 天

      const day1 = dayjs.utc().subtract(3, "day").startOf("day");
      const day2 = dayjs.utc().subtract(2, "day").startOf("day");
      const day3 = dayjs.utc().subtract(1, "day").startOf("day");

      // 第1天有AIOT，没有积分日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      // 第2天无AIOT，不填充任何数据

      // 第3天有AIOT，也有积分日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day3.toDate(),
        updateAt: day3.toDate(),
      });

      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.USER_POINT_ADDED,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        payload: JSON.stringify({
          type: UserPointUpdateType.GEAR_CHECK_IN,
        }),
        createAt: day3.toDate(),
        updateAt: day3.toDate(),
      });

      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      // 只有第1天应该加积分
      const expectedPoints = initialBalance + settings.checkInPoint;
      expect(result.pointBalance).toBe(expectedPoints);
    });

    it("should handle errors gracefully and still return membership", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto();

      // 不填充数据，直接调用应该不会报错
      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      // 应该返回会员
      expect(result).toBeDefined();
      expect(result.uid).toBe(testUid);
      expect(result.pointBalance).toBe(initialBalance);
    });

    it("should handle invalid JSON payload gracefully", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto(testUid, 1);
      const day1 = dayjs.utc().subtract(1, "day").startOf("day");

      // 填充 AIOT 日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      // 填充无效 JSON 的积分日志
      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.USER_POINT_ADDED,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        payload: "invalid json", // 无效的 JSON
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      const result = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );

      // 应该当作没有设备打卡积分，添加积分
      const expectedPoints = initialBalance + settings.checkInPoint;
      expect(result.pointBalance).toBe(expectedPoints);
    });

    it("should not add points again when fixGearEventsPoints is called multiple times", async () => {
      // 创建会员
      const membership = await membershipService.create(
        mockMembership([], testUid),
      );
      const initialBalance = membership.pointBalance;

      const dto = mockFixGearEventsPointsDto(testUid, 2); // 测试 2 天

      // 填充真实的 AIOT 日志数据 - 2 天都有 AIOT 日志
      const day1 = dayjs.utc().subtract(2, "day").startOf("day");
      const day2 = dayjs.utc().subtract(1, "day").startOf("day");

      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day1.toDate(),
        updateAt: day1.toDate(),
      });

      await deviceLogModel.create({
        source: DeviceLogSource.SYSTEM,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: testUid,
        userIds: [testUid],
        virtualDeviceIds: ["device-1"],
        gearIds: ["gear-1"],
        characterIds: [],
        chatTopicIds: [],
        createAt: day2.toDate(),
        updateAt: day2.toDate(),
      });

      // 第一次调用
      const result1 = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );
      const expectedPoints = initialBalance + settings.checkInPoint * 2;
      expect(result1.pointBalance).toBe(expectedPoints);

      // 第二次调用同样的修复
      const result2 = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );
      // 不应该再次添加积分，因为已经有设备打卡积分日志了
      expect(result2.pointBalance).toBe(expectedPoints);

      // 第三次调用，确保积分不会继续增加
      const result3 = await membershipService.fixGearEventsPoints(
        membership.id,
        dto,
        testUid,
      );
      expect(result3.pointBalance).toBe(expectedPoints);
    });
  });
});

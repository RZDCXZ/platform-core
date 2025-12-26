import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Campaign, CampaignSchema } from "src/campaign";
import { settings } from "src/config";
import { DeviceGiftCard, DeviceGiftCardSchema } from "src/device-gift-card";
import { DeviceLogService } from "src/device-log";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import {
  Membership,
  MembershipSchema,
  MembershipService,
} from "src/membership";
import { Order, OrderSchema, OrderService } from "src/order";
import { Payment, PaymentSchema, PaymentService } from "src/payment";
import { Plan, PlanSchema, PlanService } from "src/plan";
import {
  Subscription,
  SubscriptionSchema,
  SubscriptionService,
} from "src/subscription";
import { UserService } from "src/user/user.service";
import { VirtualDeviceService } from "src/virtual-device/virtual-device.service";

import { CreateUserCheckInRecordDto } from "./dto/create-user-check-in-record.dto";
import {
  UserCheckInRecord,
  UserCheckInRecordSchema,
  UserCheckInType,
} from "./entities/user-check-in-record.entity";
import { UserCheckInRecordService } from "./user-check-in-record.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-user-check-in-record-test`;

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("UserCheckInRecordService", () => {
  let userCheckInRecordService: UserCheckInRecordService;
  let membershipService: MembershipService;

  let mongoConnection: Connection;
  let userCheckInRecordModel: Model<UserCheckInRecord>;
  let membershipModel: Model<Membership>;
  let orderModel: Model<Order>;
  let paymentModel: Model<Payment>;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let deviceGiftCardModel: Model<DeviceGiftCard>;
  let campaignModel: Model<Campaign>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    userCheckInRecordModel = mongoConnection.model<UserCheckInRecord>(
      UserCheckInRecord.name,
      UserCheckInRecordSchema,
    );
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserCheckInRecordService,
        {
          provide: getModelToken(UserCheckInRecord.name),
          useValue: userCheckInRecordModel,
        },
        UserService,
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
        {
          provide: getModelToken(DeviceGiftCard.name),
          useValue: deviceGiftCardModel,
        },
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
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

    userCheckInRecordService = module.get<UserCheckInRecordService>(
      UserCheckInRecordService,
    );
    membershipService = module.get<MembershipService>(MembershipService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "6711f5e3e7868fc9830285f5",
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
    expect(userCheckInRecordService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createUserCheckInRecord", () => {
    it("should create a userCheckInRecord", async () => {
      const toBeCreated: CreateUserCheckInRecordDto = {
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const userCheckInRecord =
        await userCheckInRecordService.create(toBeCreated);
      expect(userCheckInRecord).toBeDefined();
      expect(userCheckInRecord).toMatchObject(toBeCreated);
      const membership = await membershipService.getByUId(
        userCheckInRecord.userId,
      );
      expect(membership).toBeDefined();
      expect(membership.pointBalance).toBe(settings.checkInPoint);
    });
  });

  describe("listUserCheckInRecord", () => {
    it("should list userCheckInRecords", async () => {
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      const userCheckInRecords = await userCheckInRecordService.list({});
      expect(userCheckInRecords).toBeDefined();
      expect(userCheckInRecords).toHaveLength(3);
    });
  });

  describe("countUserCheckInRecord", () => {
    it("should count userCheckInRecord", async () => {
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      await userCheckInRecordService.create({
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      });
      const count = await userCheckInRecordService.count({});
      expect(count).toBe(3);
    });
  });

  describe("getUserCheckInRecord", () => {
    it("should get a userCheckInRecord", async () => {
      const toBeCreated: CreateUserCheckInRecordDto = {
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const userCheckInRecord =
        await userCheckInRecordService.create(toBeCreated);
      const found = await userCheckInRecordService.get(userCheckInRecord.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteUserCheckInRecord", () => {
    it("should delete a userCheckInRecord", async () => {
      const toBeCreated: CreateUserCheckInRecordDto = {
        type: UserCheckInType.DAILY_APP_CHECK_IN,
        userId: new ObjectId().toString(),
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const userCheckInRecord =
        await userCheckInRecordService.create(toBeCreated);
      const deleted = await userCheckInRecordService.delete(
        userCheckInRecord.id,
      );
      expect(deleted).toBeDefined();
      const membership = await membershipService.getByUId(
        userCheckInRecord.userId,
      );
      expect(membership).toBeDefined();
      expect(membership.pointBalance).toBe(0);
    });
  });
});

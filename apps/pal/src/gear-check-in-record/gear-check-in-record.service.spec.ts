import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { randomDigits } from "@repo/ts-utils/random";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Campaign, CampaignSchema } from "src/campaign";
import { settings } from "src/config";
import { DeviceGiftCard, DeviceGiftCardSchema } from "src/device-gift-card";
import { DeviceLogService } from "src/device-log";
import {
  Membership,
  MembershipSchema,
  MembershipService,
} from "src/membership";
import { Order, OrderSchema, OrderService } from "src/order";
import { Payment, PaymentSchema, PaymentService } from "src/payment";
import { Plan, PlanSchema, PlanService } from "src/plan";
import { Playlist, PlaylistSchema } from "src/playlist";
import { PresetPrompt, PresetPromptSchema } from "src/preset-prompt";
import {
  Subscription,
  SubscriptionSchema,
  SubscriptionService,
} from "src/subscription";
import { UserService } from "src/user/user.service";
import {
  VirtualDevice,
  VirtualDeviceSchema,
  VirtualDeviceService,
} from "src/virtual-device";

import { CreateGearCheckInRecordDto } from "./dto/create-gear-check-in-record.dto";
import {
  GearCheckInRecord,
  GearCheckInRecordSchema,
  GearCheckInType,
} from "./entities/gear-check-in-record.entity";
import { GearCheckInRecordService } from "./gear-check-in-record.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-gear-check-in-record-test`;

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("GearCheckInRecordService", () => {
  let gearCheckInRecordService: GearCheckInRecordService;
  let membershipService: MembershipService;

  let mongoConnection: Connection;
  let gearCheckInRecordModel: Model<GearCheckInRecord>;
  let membershipModel: Model<Membership>;
  let orderModel: Model<Order>;
  let paymentModel: Model<Payment>;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let deviceGiftCardModel: Model<DeviceGiftCard>;
  let campaignModel: Model<Campaign>;
  let virtualDeviceModel: Model<VirtualDevice>;
  let presetPromptModel: Model<PresetPrompt>;
  let playlistModel: Model<Playlist>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    gearCheckInRecordModel = mongoConnection.model<GearCheckInRecord>(
      GearCheckInRecord.name,
      GearCheckInRecordSchema,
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
    virtualDeviceModel = mongoConnection.model<VirtualDevice>(
      VirtualDevice.name,
      VirtualDeviceSchema,
    );
    presetPromptModel = mongoConnection.model<PresetPrompt>(
      PresetPrompt.name,
      PresetPromptSchema,
    );
    playlistModel = mongoConnection.model<Playlist>(
      Playlist.name,
      PlaylistSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GearCheckInRecordService,
        {
          provide: getModelToken(GearCheckInRecord.name),
          useValue: gearCheckInRecordModel,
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
        EventEmitter2,
        {
          provide: DeviceLogService,
          useValue: {
            listByTimeline: jest.fn(),
          },
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        VirtualDeviceService,
        {
          provide: getModelToken(VirtualDevice.name),
          useValue: virtualDeviceModel,
        },
        {
          provide: getModelToken(PresetPrompt.name),
          useValue: presetPromptModel,
        },
        {
          provide: getModelToken(Playlist.name),
          useValue: playlistModel,
        },
      ],
    }).compile();

    gearCheckInRecordService = module.get<GearCheckInRecordService>(
      GearCheckInRecordService,
    );
    membershipService = module.get<MembershipService>(MembershipService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "6711f5e3e7868fc9830285f5",
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });

    (getProjectGear as jest.Mock).mockResolvedValue({
      data: {
        id: "67cfd0d5842a1af6ba1108d5",
        bindTo: "6711f5e3e7868fc9830285f5",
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
    expect(gearCheckInRecordService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createGearCheckInRecord", () => {
    it("should create a gearCheckInRecord", async () => {
      const gearId = "67cfd0d5842a1af6ba1108d5";

      await new virtualDeviceModel({
        id: new ObjectId().toString(),
        gearId,
        userScope: "scope",
        digitalId: randomDigits(8),
      }).save();

      const toBeCreated: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const { created: gearCheckInRecord } =
        await gearCheckInRecordService.create(toBeCreated);
      expect(gearCheckInRecord).toBeDefined();
      expect(gearCheckInRecord).toMatchObject(toBeCreated);
      const membership = await membershipService.getByUId(
        gearCheckInRecord.userId,
      );
      expect(membership).toBeDefined();
      expect(membership.pointBalance).toBe(settings.checkInPoint);
    });
  });

  describe("listGearCheckInRecord", () => {
    it("should list gearCheckInRecords", async () => {
      const gearId = "67cfd0d5842a1af6ba1108d5";

      await new virtualDeviceModel({
        id: new ObjectId().toString(),
        gearId,
        userScope: "scope",
        digitalId: randomDigits(8),
      }).save();

      const toBeCreated: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated);

      const toBeCreated2: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-02T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated2);

      const toBeCreated3: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-03T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated3);
      const userCheckInRecords = await gearCheckInRecordService.list({});
      expect(userCheckInRecords).toBeDefined();
      expect(userCheckInRecords).toHaveLength(3);
    });
  });

  describe("countUserCheckInRecord", () => {
    it("should count userCheckInRecord", async () => {
      const gearId = "67cfd0d5842a1af6ba1108d5";

      await new virtualDeviceModel({
        id: new ObjectId().toString(),
        gearId,
        userScope: "scope",
        digitalId: randomDigits(8),
      }).save();

      const toBeCreated: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated);

      const toBeCreated2: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-02T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated2);

      const toBeCreated3: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-03T00:00:00.000Z"),
      };
      await gearCheckInRecordService.create(toBeCreated3);
      const count = await gearCheckInRecordService.count({});
      expect(count).toBe(3);
    });
  });

  describe("getUserCheckInRecord", () => {
    it("should get a userCheckInRecord", async () => {
      const gearId = "67cfd0d5842a1af6ba1108d5";

      await new virtualDeviceModel({
        id: new ObjectId().toString(),
        gearId,
        userScope: "scope",
        digitalId: randomDigits(8),
      }).save();

      const toBeCreated: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const { created: gearCheckInRecord } =
        await gearCheckInRecordService.create(toBeCreated);
      const found = await gearCheckInRecordService.get(gearCheckInRecord.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteUserCheckInRecord", () => {
    it("should delete a userCheckInRecord", async () => {
      const gearId = "67cfd0d5842a1af6ba1108d5";

      await new virtualDeviceModel({
        id: new ObjectId().toString(),
        gearId,
        userScope: "scope",
        digitalId: randomDigits(8),
      }).save();

      const toBeCreated: CreateGearCheckInRecordDto = {
        type: GearCheckInType.DAILY_FIRST_CHAT,
        gearId,
        checkInAt: new Date("2025-01-01T00:00:00.000Z"),
      };
      const { created: gearCheckInRecord } =
        await gearCheckInRecordService.create(toBeCreated);
      const { gearCheckInRecord: deleted } =
        await gearCheckInRecordService.delete(gearCheckInRecord.id);
      expect(deleted).toBeDefined();
      const membership = await membershipService.getByUId(
        gearCheckInRecord.userId,
      );
      expect(membership).toBeDefined();
      expect(membership.pointBalance).toBe(0);
    });
  });
});

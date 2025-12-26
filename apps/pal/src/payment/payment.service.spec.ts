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
import { OrderCreatedEvent, SubscriptionCreatedRenewedEvent } from "src/events";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { dayjs } from "src/lib/dayjs";
import { Membership, MembershipService } from "src/membership";
import { Order, OrderSchema, OrderService } from "src/order";
import { CreateOrderDto } from "src/order/dto/create-order.dto";
import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanSchema,
  PlanService,
  PlanType,
} from "src/plan";
import { CreatePlanDto } from "src/plan/dto/create-plan.dto";
import {
  Subscription,
  SubscriptionSchema,
  SubscriptionService,
} from "src/subscription";
import { UserService } from "src/user";
import { VirtualDeviceService } from "src/virtual-device/virtual-device.service";

import { CreatePaymentDto } from "./dto/create-payment.dto";
import { Payment, PaymentSchema } from "./entities/payment.entity";
import { PaymentService } from "./payment.service";

const mockPayment = (uid, orderId, txn, externalId): CreatePaymentDto => ({
  uid,
  orderId,
  txn,
  purchaseAt: dayjs().toDate(),
  channel: PlanChannel.TEST,
  amount: "10.23",
  externalId,
});

const mockOrder = (uid, planId): CreateOrderDto => ({
  uid,
  planId,
  channel: PlanChannel.TEST,
});

const mockPlan = (): CreatePlanDto => ({
  name: "test",
  channelItems: [
    {
      channel: PlanChannel.TEST,
      config: "sss",
    },
  ],
  type: PlanType.ONE_TIME,
  period: PlanPeriod.MONTH,
  discountPrice: "20",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-payment-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("PaymentService", () => {
  let paymentService: PaymentService;
  let subscriptionService: SubscriptionService;
  let orderService: OrderService;
  let planService: PlanService;
  let mongoConnection: Connection;
  let paymentModel: Model<Payment>;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let orderModel: Model<Order>;
  let membershipModel: Model<Membership>;
  let campaignModel: Model<Campaign>;
  let dgcModel: Model<DeviceGiftCard>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    paymentModel = mongoConnection.model<Payment>(Payment.name, PaymentSchema);
    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );

    subscriptionModel = mongoConnection.model<Subscription>(
      Subscription.name,
      SubscriptionSchema,
    );
    planModel = mongoConnection.model<Plan>(Plan.name, PlanSchema);
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);
    dgcModel = mongoConnection.model<DeviceGiftCard>(
      DeviceGiftCard.name,
      DeviceGiftCardSchema,
    );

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
        PaymentService,
        {
          provide: getModelToken(Payment.name),
          useValue: paymentModel,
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

    paymentService = module.get<PaymentService>(PaymentService);
    subscriptionService = module.get<SubscriptionService>(SubscriptionService);
    orderService = module.get<OrderService>(OrderService);
    planService = module.get<PlanService>(PlanService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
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
    expect(paymentService).toBeDefined();
    expect(subscriptionService).toBeDefined();
    expect(orderService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createPayment", () => {
    it("should create a payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      const toBeCreated = mockPayment(uid, oid, "1", "1");
      const payment = await paymentService.create(toBeCreated);
      expect(payment).toBeDefined();
      const { orderId, ...rest } = toBeCreated;
      expect(payment).toEqual(expect.objectContaining(rest));
      expect(payment.order.id).toEqual(orderId);
    });
  });

  describe("updatePayment", () => {
    it("should update a payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      const toBeCreated = mockPayment(uid, oid, "1", "1");
      const payment = await paymentService.create(toBeCreated);
      const updateDoc = {
        orderId: oid,
      };
      const updated = await paymentService.update(payment.id, updateDoc);
      expect(updated).toBeDefined();
      const { orderId, ...rest } = updateDoc;
      expect(payment).toEqual(expect.objectContaining(rest));
      expect(payment.order.id).toEqual(orderId);
    });
  });

  describe("listPayment", () => {
    it("should list payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      await paymentService.create(mockPayment(uid, oid, "1", "1"));
      await paymentService.create(mockPayment(uid, oid, "2", "2"));
      await paymentService.create(mockPayment(uid, oid, "3", "3"));
      const payments = await paymentService.list({});
      expect(payments).toBeDefined();
      expect(payments).toHaveLength(3);
    });
  });

  describe("countPayment", () => {
    it("should count payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      await paymentService.create(mockPayment(uid, oid, "1", "1"));
      await paymentService.create(mockPayment(uid, oid, "2", "2"));
      await paymentService.create(mockPayment(uid, oid, "3", "3"));
      const count = await paymentService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getPayment", () => {
    it("should get a payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      const toBeCreated = mockPayment(uid, oid, "1", "1");
      const payment = await paymentService.create(toBeCreated);
      const found = await paymentService.get(payment.id);
      expect(found).toBeDefined();
      const { orderId, ...rest } = toBeCreated;
      expect(payment).toEqual(expect.objectContaining(rest));
      expect(payment.order.id).toEqual(orderId);
    });
  });

  describe("deletePayment", () => {
    it("should delete a payment", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const oid = (await orderService.create(mockOrder(uid, planId))).id;
      const toBeCreated = mockPayment(uid, oid, "1", "1");
      const payment = await paymentService.create(toBeCreated);
      const deleted = await paymentService.delete(payment.id);
      expect(deleted).toBeDefined();
      const { orderId, ...rest } = toBeCreated;
      expect(payment).toEqual(expect.objectContaining(rest));
      expect(payment.order.id).toEqual(orderId);
    });
  });

  describe("createWithOrder", () => {
    it("should create a payment with order", async () => {
      const uid = new ObjectId().toString();
      const planId = (await planService.create(mockPlan())).id;
      const order = await orderService.create(mockOrder(uid, planId));

      const payload = new OrderCreatedEvent(order);

      await paymentService.createWithOrder(payload);

      const payments = await paymentService.list({
        orderId: order.id,
      });

      expect(payments).toHaveLength(1);
      expect(payments[0].order.id).toEqual(order.id);
      expect(payments[0].amount).toEqual(order.plan.discountPrice);
      expect(payments[0].channel).toEqual(order.channel);
      expect(payments[0].uid).toBe(uid);
      expect(payments[0].purchaseAt).toBeInstanceOf(Date);
      expect(payments[0].txn).toBeDefined();
      expect(payments[0].externalId).toBe(order.id);
    });
  });

  describe("createWithSubscription", () => {
    it("should create a payment with subscription", async () => {
      const uid = new ObjectId().toString();

      const mPlan = {
        name: "test",
        channelItems: [
          {
            channel: PlanChannel.DEVICE_GIFT_CARD,
            config: "sss",
          },
        ],
        type: PlanType.SUBSCRIPTION,
        period: PlanPeriod.MONTH,
        discountPrice: "20",
      };

      const plan = await planService.create(mPlan);
      const subscription = await subscriptionService.create({
        planId: plan.id,
        uid,
        nextRenewAt: dayjs().add(1, "month").toDate(),
        channel: PlanChannel.DEVICE_GIFT_CARD,
      });

      await paymentService.createWithSubscription(
        new SubscriptionCreatedRenewedEvent(subscription),
      );

      const payments = await paymentService.list({
        subscriptionId: subscription.id,
      });

      expect(payments).toHaveLength(1);
      expect(payments[0].subscription.id).toEqual(subscription.id);
      expect(payments[0].amount).toEqual(plan.discountPrice);
      expect(payments[0].channel).toEqual(PlanChannel.DEVICE_GIFT_CARD);
      expect(payments[0].uid).toBe(uid);
      expect(payments[0].subscriptionCreateAt).toEqual(subscription.createAt);
      expect(payments[0].purchaseAt).toBeInstanceOf(Date);
      expect(payments[0].txn).toBeDefined();
      expect(payments[0].externalId).toBe(`${subscription.id}/1`);
    });
  });
});

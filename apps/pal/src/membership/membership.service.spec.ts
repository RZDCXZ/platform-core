import { faker } from '@faker-js/faker';
import { getUser } from '@haivivi/auth-sdk-ts-fetch';
import { getQueueToken } from '@nestjs/bull';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from '@repo/ts-utils/dayjs';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { Campaign, CampaignSchema, CampaignService } from 'src/campaign';
import { settings } from 'src/config';
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
  DeviceGiftCardService,
} from 'src/device-gift-card';
import { MembershipRenewedEvent } from 'src/events';
import { Order, OrderSchema, OrderService, OrderStatus } from 'src/order';
import { Payment, PaymentSchema, PaymentService } from 'src/payment';
import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanSchema,
  PlanService,
  PlanType,
} from 'src/plan';
import {
  Subscription,
  SubscriptionSchema,
  SubscriptionService,
  SubscriptionStatus,
} from 'src/subscription';
import { UserService } from 'src/user';

import { AddSubtractPointDto } from './dto/add-subtract-point.dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { Membership, MembershipSchema } from './entities/membership.entity';
import { MembershipService } from './membership.service';

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-membership-test`;

const mockMembership = (
  gtmLabels?: string[],
  uid?: string,
): CreateMembershipDto => ({
  gtmLabels: gtmLabels || [],
  uid: uid || '6711f5e3e7868fc9830285f5',
});

jest.mock('@haivivi/auth-sdk-ts-fetch', () => ({
  getUser: jest.fn(),
}));

describe('MembershipService', () => {
  let membershipService: MembershipService;
  let orderService: OrderService;
  let paymentService: PaymentService;
  let subscriptionService: SubscriptionService;
  let planService: PlanService;

  let mongoConnection: Connection;
  let membershipModel: Model<Membership>;
  let orderModel: Model<Order>;
  let paymentModel: Model<Payment>;
  let subscriptionModel: Model<Subscription>;
  let planModel: Model<Plan>;
  let deviceGiftCardModel: Model<DeviceGiftCard>;
  let campaignModel: Model<Campaign>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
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
          provide: getQueueToken('pending-renew-subscription-actions'),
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
        EventEmitter2,
      ],
    }).compile();

    membershipService = module.get<MembershipService>(MembershipService);
    orderService = module.get<OrderService>(OrderService);
    paymentService = module.get<PaymentService>(PaymentService);
    subscriptionService = module.get<SubscriptionService>(SubscriptionService);
    planService = module.get<PlanService>(PlanService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: '6711f5e3e7868fc9830285f5',
        ns: settings.init.namespace.key,
        scope: 'scope',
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

  it('should be defined', () => {
    expect(membershipService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createMembership', () => {
    it('should create a membership', async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      expect(membership).toBeDefined();
      expect(membership.userScope).toBe('scope');
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe('updateMembership', () => {
    it('should update a membership', async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const updateDoc = {
        gtmLabels: [faker.commerce.productName()],
      };
      const updated = await membershipService.update(membership.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated.userScope).toBe('scope');
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listMembership', () => {
    it('should list membership', async () => {
      await membershipService.create(mockMembership(undefined, 'id_1'));
      await membershipService.create(mockMembership(undefined, 'id_2'));
      await membershipService.create(mockMembership(undefined, 'id_3'));
      const memberships = await membershipService.list({});
      expect(memberships).toBeDefined();
      expect(memberships).toHaveLength(3);
    });
  });

  describe('countMembership', () => {
    it('should count membership', async () => {
      await membershipService.create(mockMembership(undefined, 'id_1'));
      await membershipService.create(mockMembership(undefined, 'id_2'));
      await membershipService.create(mockMembership(undefined, 'id_3'));
      const count = await membershipService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getMembership', () => {
    it('should get a membership', async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const found = await membershipService.get(membership.id);
      expect(found).toBeDefined();
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe('deleteMembership', () => {
    it('should delete a membership', async () => {
      const toBeCreated = mockMembership();
      const membership = await membershipService.create(toBeCreated);
      const deleted = await membershipService.delete(membership.id);
      expect(deleted).toBeDefined();
      expect(membership).toMatchObject(toBeCreated);
    });
  });

  describe('getOrCreate', () => {
    it('should get or create a membership by uid', async () => {
      const uid = mockMembership().uid;

      // only upsert with uid
      let membership = await membershipService.getOrCreate(
        {
          uid,
        },
        {
          uid,
          expiryUnixSec: dayjs().subtract(1, 'day').unix(),
        },
      );

      expect(membership).toBeDefined();
      expect(membership.uid).toBe(uid);
      expect(membership.userScope).toBe('scope');
      expect(membership.expireAt).toBeDefined();
      expect(
        dayjs(membership.expireAt)
          .startOf('day')
          .diff(dayjs().startOf('day'), 'days'),
      ).toBe(-1);

      // 第二次调用，修改字段，但是无效
      membership = await membershipService.getOrCreate(
        {
          uid,
        },
        {
          uid,
          expireAt: dayjs().add(1, 'day').toDate(),
          gtmLabels: ['label1', 'label2'],
        },
      );

      expect(membership).toBeDefined();
      expect(membership.uid).toBe(uid);
      expect(membership.expireAt).toBeDefined();
      expect(
        dayjs(membership.expireAt)
          .startOf('day')
          .diff(dayjs().startOf('day'), 'days'),
      ).toBe(-1);
      expect(membership.gtmLabels.length).toBe(0);
    });
  });

  describe('renewMembership', () => {
    it('should renew a membership success with order', async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: 'test',
        channelItems: [
          {
            channel,
            config: 'sss',
          },
        ],
        type: PlanType.ONE_TIME,
        period: PlanPeriod.QUARTER,
        discountPrice: '20',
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
          'days',
        ),
      ).toBe(0);

      // should update order
      const newOrder = await orderService.get(order.id);

      expect(newOrder.status).toBe(OrderStatus.COMPLETED);
      expect(newOrder.purchaseAt).toEqual(payment.purchaseAt);
      expect(newOrder.channel).toBe(payment.channel);
    });

    it('should renew a membership success with subscription', async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: 'test',
        channelItems: [
          {
            channel,
            config: 'sss',
          },
        ],
        type: PlanType.SUBSCRIPTION,
        period: PlanPeriod.MONTH,
        discountPrice: '20',
      };

      const plan = await planService.create(mPlan);

      const mSubscription = {
        uid,
        planId: plan.id,
        nextRenewAt: dayjs().add(1, 'day').toDate(),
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
      expect(dayjs(newSubscription.nextRenewAt).diff(dayjs(), 'h')).toBe(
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
          'days',
        ),
      ).toBe(0);
    });

    it('renewCount + 1 >= maximumRenewCount, should cancel subscription after renew', async () => {
      const uid = new ObjectId().toString();
      const channel = PlanChannel.DEVICE_GIFT_CARD;

      const mPlan = {
        name: 'test',
        channelItems: [
          {
            channel,
            config: 'sss',
          },
        ],
        type: PlanType.SUBSCRIPTION,
        period: PlanPeriod.MONTH,
        discountPrice: '20',
      };

      const plan = await planService.create(mPlan);

      const mSubscription = {
        uid,
        planId: plan.id,
        nextRenewAt: dayjs().add(1, 'day').toDate(),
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

  describe('pointBalance', () => {
    it('should add and subtract point for membership', async () => {
      const membership = await membershipService.create(
        mockMembership(undefined, 'id_1'),
      );
      const addDto: AddSubtractPointDto = {
        amount: 100,
      };
      let result = await membershipService.addPoint(membership.id, addDto);
      expect(result.pointBalance).toBe(100);

      const subtractDto: AddSubtractPointDto = {
        amount: 50,
      };
      result = await membershipService.subtractPoint(
        membership.id,
        subtractDto,
      );
      expect(result.pointBalance).toBe(50);
    });
  });
});

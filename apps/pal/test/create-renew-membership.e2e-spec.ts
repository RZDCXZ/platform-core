import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import {
  MongooseModule,
  getConnectionToken,
  getModelToken,
} from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import dayjs from "@repo/ts-utils/dayjs";
import { delay } from "@repo/ts-utils/helpers";
import { ObjectId } from "mongodb";
import { Connection, Model } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { settings } from "src/config";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { SubscriptionCreatedRenewedEvent } from "src/events";
import { MembershipModule, MembershipService } from "src/membership";
import { OrderModule, OrderService } from "src/order";
import {
  Payment,
  PaymentModule,
  PaymentSchema,
  PaymentService,
} from "src/payment";
import {
  PlanChannel,
  PlanModule,
  PlanPeriod,
  PlanService,
  PlanType,
} from "src/plan";
import {
  Subscription,
  SubscriptionModule,
  SubscriptionSchema,
  SubscriptionService,
  SubscriptionStatus,
} from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { PalUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

const randomString = () => Math.random().toString(36).substring(7);

describe("create or renew membership (e2e)", () => {
  let app: INestApplication;
  let planService: PlanService;
  let subscriptionService: SubscriptionService;
  let orderService: OrderService;
  let membershipService: MembershipService;
  let paymentService: PaymentService;
  let user: PalUser;
  let token: string;
  let subscriptionModel: Model<Subscription>;
  let paymentModel: Model<Payment>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-create-renew-membership-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        PlanModule,
        SubscriptionModule,
        OrderModule,
        MembershipModule,
        PaymentModule,
        EventEmitterModule.forRoot(),
        MongooseModule.forFeature([
          {
            name: Subscription.name,
            schema: SubscriptionSchema,
          },
          {
            name: Payment.name,
            schema: PaymentSchema,
          },
        ]),
        DeviceLogModule,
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
    subscriptionService =
      moduleFixture.get<SubscriptionService>(SubscriptionService);
    orderService = moduleFixture.get<OrderService>(OrderService);
    membershipService = moduleFixture.get<MembershipService>(MembershipService);
    paymentService = moduleFixture.get<PaymentService>(PaymentService);
    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    subscriptionModel = moduleFixture.get<Model<Subscription>>(
      getModelToken(Subscription.name),
    );
    paymentModel = moduleFixture.get<Model<Payment>>(
      getModelToken(Payment.name),
    );
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 开通会员
  it("Create membership", async () => {
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.TEST,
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
    await orderService.create({
      uid: user.id,
      planId: plan.id,
      channel: PlanChannel.TEST,
      externalId: randomString(),
    });

    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(2000);
    const membership = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership.expireAt).diff(dayjs().startOf("days"), "months"),
    ).toEqual(1);
  });

  // // 使用uid 开通会员
  it("create membership by uid", async () => {
    const resp = await request(app.getHttpServer())
      .post("/memberships/@getByUser")
      .send({
        uid: user.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    expect(resp.body).toBeDefined();
    expect(resp.body.uid).toEqual(user.id);
    expect(resp.body.active).toBe(false);
  });

  // 续费有效期内的会员
  it("Renew valid membership", async () => {
    const validMembership = await membershipService.create({
      uid: user.id,
    });
    validMembership.expiryUnixSec = dayjs().add(1, "month").unix();
    await validMembership.save();
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.TEST,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.QUARTER,
      originalPrice: "20",
      discountPrice: "18.9",
      firsttimePrice: "10.9",
      enableFirsttimePrice: true,
    });
    await orderService.create({
      uid: user.id,
      planId: plan.id,
      channel: PlanChannel.TEST,
      externalId: randomString(),
    });
    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(2000);
    const membership = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership.expireAt).diff(
        dayjs(validMembership.expireAt),
        "months",
      ),
    ).toEqual(3);
  });

  // 续费过期会员
  it("Renew overdue membership", async () => {
    const membership = await membershipService.create({
      uid: user.id,
    });
    membership.expiryUnixSec = dayjs().subtract(1, "month").unix();
    await membership.save();
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.TEST,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.YEAR,
      originalPrice: "20",
      discountPrice: "18.9",
      firsttimePrice: "10.9",
      enableFirsttimePrice: true,
    });
    await subscriptionService.create({
      uid: user.id,
      planId: plan.id,
      nextRenewAt: dayjs().add(1, "month").toDate(),
      channel: PlanChannel.TEST,
    });

    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(2000);
    const membership1 = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership1.expireAt).diff(dayjs(membership.expireAt), "years"),
    ).toEqual(1);
  });

  // 已有payment情况下续费
  it("Renew membership when payment created", async () => {
    const membership = await membershipService.create({
      uid: user.id,
    });
    membership.expiryUnixSec = dayjs().subtract(1, "month").unix();
    await membership.save();
    const plan = await planService.create({
      name: "test plan name",
      channelItems: [
        {
          channel: PlanChannel.TEST,
          config: "sss",
        },
      ],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.YEAR,
      originalPrice: "20",
      discountPrice: "18.9",
      firsttimePrice: "10.9",
      enableFirsttimePrice: true,
    });
    const subscription = await new subscriptionModel({
      uid: user.id,
      nextRenewAt: dayjs().add(1, "month").toDate(),
      channel: PlanChannel.TEST,
      plan,
      status: SubscriptionStatus.VALID,
    }).save();

    // 创建payment但不发送通知
    await new paymentModel({
      uid: user.id,
      subscription: subscription.id,
      txn: new ObjectId().toString(),
      externalId: `${subscription.id}/1`,
      purchaseAt: new Date(),
      amount: plan.discountPrice,
      channel: PlanChannel.TEST,
      subscriptionCreateAt: subscription.createAt,
      planId: subscription.plan.id,
      userScope: user?.scope,
    }).save();

    // 重新发起续费
    await paymentService.createWithSubscription(
      new SubscriptionCreatedRenewedEvent(subscription),
    );

    await delay(2000);
    const membership1 = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership1.expireAt).diff(dayjs(membership.expireAt), "years"),
    ).toEqual(1);

    const newSubscription = await subscriptionService.get(subscription.id);
    expect(newSubscription.renewCount).toEqual(1);
  });
});

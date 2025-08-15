import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createMembership,
  createPayment,
  createPlan,
  createSubscription,
  deleteMembership,
  deletePayment,
  deletePlan,
  deleteSubscription,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ThrottlerModule, seconds } from "@nestjs/throttler";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection } from "mongoose";
import { ThrottlerStorageRedisService } from "nestjs-throttler-storage-redis";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import {
  PalAppPlan,
  PlanChannelEnum,
  PlanPeriodEnum,
  PlanTypeEnum,
} from "src/plan";
import { PalAppSubscription } from "src/subscription";
import { UserModule } from "src/user";
import { PalAppMembership } from "src/user/entities/membership.entity";
import { PalAppPayment } from "src/user/entities/payment.entity";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("User (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let userAnyone: PalAppUser;
  let plan: PalAppPlan;
  let subscription: PalAppSubscription;
  let payment: PalAppPayment;
  let membership: PalAppMembership;
  let membershipAnyone: PalAppMembership;
  let token: string;
  let otherToken: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-user-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        UserModule,
        ThrottlerModule.forRootAsync({
          useFactory: () => ({
            throttlers: [
              {
                ttl: seconds(60),
                limit: 10,
              },
            ],
            storage: new ThrottlerStorageRedisService(settings.redis),
          }),
        }),
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    const membershipCreateResp = await createMembership({
      body: {
        uid: user.id,
      },
    });
    membership = PalAppMembership.transToInstance(membershipCreateResp.data);

    const userAnyoneMocked = await mockUser(true);
    userAnyone = userAnyoneMocked.user;
    otherToken = userAnyoneMocked.token;

    const membershipAnyoneCreateResp = await createMembership({
      body: {
        uid: userAnyone.id,
      },
    });
    membershipAnyone = PalAppMembership.transToInstance(
      membershipAnyoneCreateResp.data,
    );

    const planResp = await createPlan({
      body: {
        name: faker.animal.cat(),
        channelItems: [
          {
            channel: PlanChannelEnum.TEST,
            config: faker.finance.accountNumber(),
          },
        ],
        type: faker.helpers.arrayElement(Object.values(PlanTypeEnum)),
        period: faker.helpers.arrayElement(Object.values(PlanPeriodEnum)),
        originalPrice: faker.finance.amount({
          min: 10,
          max: 50,
        }),
        discountPrice: faker.finance.amount({
          min: 10,
          max: 50,
        }),
        firsttimePrice: faker.finance.amount({
          min: 10,
          max: 50,
        }),
        enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
      },
    });
    plan = PalAppPlan.transToInstance(planResp.data);

    const orderAt = faker.date.anytime();

    const subscriptionResp = await createSubscription({
      body: {
        uid: user.id,
        planId: plan.id,
        nextRenewAt: dayjs(orderAt).add(1, "month").toDate(),
        channel: PlanChannelEnum[faker.helpers.arrayElement(plan.channels)],
      },
    });
    subscription = PalAppSubscription.transToInstance(subscriptionResp.data);

    const paymentResp = await createPayment({
      body: {
        uid: user.id,
        txn: faker.finance.accountNumber(),
        purchaseAt: faker.date.recent(),
        amount: faker.finance.amount({
          min: 10,
          max: 50,
        }),
        subscriptionId: subscription.id,
        channel: PlanChannelEnum[subscription.channel],
        externalId: faker.string.uuid(),
      },
    });
    payment = PalAppPayment.transToInstance(paymentResp.data);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: userAnyone.id } });
      await deleteMembership({ path: { membershipId: membership.id } });
      await deleteMembership({ path: { membershipId: membershipAnyone.id } });
      await deletePlan({ path: { planId: plan.id } });
      await deleteSubscription({ path: { subscriptionId: subscription.id } });
      await deletePayment({ path: { paymentId: payment.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("Get user profile", async () => {
    // 获取其他用户的信息
    const profileResp = await request(app.getHttpServer())
      .get(`/user-profiles/${userAnyone.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const profile = profileResp.body;
    expect(profile).toBeDefined();
    expect(profile.membership).toBeUndefined();
    expect(userAnyone.id).toBe(profile.id);
  });

  it("Get my membership", async () => {
    // 获取当前登录用户的信息
    const profileResp = await request(app.getHttpServer())
      .get("/membership")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const _membership = profileResp.body;
    expect(_membership).toBeDefined();
    expect(_membership.id).toBe(membership.id);
  });

  it("List membership changes", async () => {
    // 获取会员续费记录列表
    const listPaymentsResp = await request(app.getHttpServer())
      .get("/membership-changes")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const paymentList = listPaymentsResp.body;
    expect(paymentList).toBeDefined();
    // 订阅会自动触发一次 payment 创建
    expect(paymentList).toHaveLength(2);
  });

  it("Get membership change", async () => {
    // 获取会员续费记录详情(成功)
    const paymentResp = await request(app.getHttpServer())
      .get(`/membership-changes/${payment.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const paymentFounded = paymentResp.body;
    expect(paymentFounded).toBeDefined();
    expect(paymentFounded.id).toBe(payment.id);

    // 获取会员续费记录详情失败（无权限）
    await request(app.getHttpServer())
      .get(`/membership-changes/${payment.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });

  it("Sign push token", async () => {
    // restictToken
    const restictResp = await request(app.getHttpServer())
      .post("/sign-push-token")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const restictToken = restictResp.body;
    expect(restictToken).toBeDefined();
    expect(restictToken.token).toBeDefined();
  });
});

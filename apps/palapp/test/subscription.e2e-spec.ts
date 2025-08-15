import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createPlan,
  createSubscription,
  deletePlan,
  deleteSubscription,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection } from "mongoose";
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
import { PalAppSubscription, SubscriptionModule } from "src/subscription";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("Subscription (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let plan: PalAppPlan;
  let subscription: PalAppSubscription;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-subscription-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        SubscriptionModule,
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

    const otherUserMocked = await mockUser(true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;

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
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
      await deletePlan({ path: { planId: plan.id } });
      await deleteSubscription({ path: { subscriptionId: subscription.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List subscriptions", async () => {
    // 获取订阅记录列表
    const listSubscriptionResp = await request(app.getHttpServer())
      .get("/subscriptions")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const subscriptionList1 = listSubscriptionResp.body;
    expect(subscriptionList1).toBeDefined();
    expect(subscriptionList1).toHaveLength(1);
  });

  it("Get subscription", async () => {
    // 获取订阅记录(成功)
    const subscriptionResp = await request(app.getHttpServer())
      .get(`/subscriptions/${subscription.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const subscriptionFounded = subscriptionResp.body;
    expect(subscriptionFounded).toBeDefined();
    expect(subscriptionFounded.id).toBe(subscription.id);

    // 获取订阅记录(失败)
    await request(app.getHttpServer())
      .get(`/subscriptions/${subscription.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });
});

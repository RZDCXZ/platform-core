import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  CoreAPIClient as PalCoreAPIClient,
  PlanChannel,
  PlanPeriod,
  PlanType,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppPlan } from 'src/plan';
import { PalAppSubscription } from 'src/subscription';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('Subscription (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let plan: PalAppPlan;
  let subscription: PalAppSubscription;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/subscription-e2e';

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    authClient = moduleFixture.get('AUTH_CLIENT');
    palClient = moduleFixture.get('PAL_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    const otherUserMocked = await mockUser(authClient, true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;

    const planResp = await palClient.createPlan({
      body: {
        name: faker.animal.cat(),
        channelItems: [
          {
            channel: PlanChannel.TEST,
            config: faker.finance.accountNumber(),
          },
        ],
        type: faker.helpers.arrayElement(Object.values(PlanType)),
        period: faker.helpers.arrayElement(Object.values(PlanPeriod)),
        originalPrice: faker.finance.amount({ min: 10, max: 50 }),
        discountPrice: faker.finance.amount({ min: 10, max: 50 }),
        firsttimePrice: faker.finance.amount({ min: 10, max: 50 }),
        enableFirsttimePrice: faker.helpers.arrayElement([true, false]),
      },
    });
    plan = PalAppPlan.transToInstance(planResp.data);

    const orderAt = faker.date.anytime().toISOString();
    const subscriptionResp = await palClient.createSubscription({
      body: {
        uid: user.id,
        planId: plan.id,
        nextRenewAt: dayjs(orderAt).add(1, 'month').toISOString(),
        channel: PlanChannel[faker.helpers.arrayElement(plan.channels)],
      },
    });
    subscription = PalAppSubscription.transToInstance(subscriptionResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: otherUser.id });
      await palClient.deletePlan({ planId: plan.id });
      await palClient.deleteSubscription({ subscriptionId: subscription.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List subscriptions`, async () => {
    // 获取订阅记录列表
    const listSubscriptionResp = await request(app.getHttpServer())
      .get(`/subscriptions`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const subscriptionList1 = listSubscriptionResp.body;
    expect(subscriptionList1).toBeDefined();
    expect(subscriptionList1).toHaveLength(1);
  });

  it(`Get subscription`, async () => {
    // 获取订阅记录(成功)
    const subscriptionResp = await request(app.getHttpServer())
      .get(`/subscriptions/${subscription.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const subscriptionFounded = subscriptionResp.body;
    expect(subscriptionFounded).toBeDefined();
    expect(subscriptionFounded.id).toBe(subscription.id);

    // 获取订阅记录(失败)
    await request(app.getHttpServer())
      .get(`/subscriptions/${subscription.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });
});

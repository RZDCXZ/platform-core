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
import { PalAppMembership } from 'src/user/entities/membership.entity';
import { PalAppPayment } from 'src/user/entities/payment.entity';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('User (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let userAnyone: PalAppUser;
  let plan: PalAppPlan;
  let subscription: PalAppSubscription;
  let payment: PalAppPayment;
  let membership: PalAppMembership;
  let membershipAnyone: PalAppMembership;
  let token: string;
  let otherToken: string;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/user-e2e';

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

    const membershipCreateResp = await palClient.createMembership({
      body: {
        uid: user.id,
      },
    });
    membership = PalAppMembership.transToInstance(membershipCreateResp.data);

    const userAnyoneMocked = await mockUser(authClient, true);
    userAnyone = userAnyoneMocked.user;
    otherToken = userAnyoneMocked.token;

    const membershipAnyoneCreateResp = await palClient.createMembership({
      body: {
        uid: userAnyone.id,
      },
    });
    membershipAnyone = PalAppMembership.transToInstance(
      membershipAnyoneCreateResp.data,
    );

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

    const paymentResp = await palClient.createPayment({
      body: {
        uid: user.id,
        txn: faker.finance.accountNumber(),
        purchaseAt: faker.date.recent().toISOString(),
        amount: faker.finance.amount({ min: 10, max: 50 }),
        subscriptionId: subscription.id,
        channel: PlanChannel[subscription.channel],
        externalId: faker.string.uuid(),
      },
    });
    payment = PalAppPayment.transToInstance(paymentResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: userAnyone.id });
      await palClient.deleteMembership({ membershipId: membership.id });
      await palClient.deleteMembership({ membershipId: membershipAnyone.id });
      await palClient.deletePlan({ planId: plan.id });
      await palClient.deleteSubscription({ subscriptionId: subscription.id });
      await palClient.deletePayment({ paymentId: payment.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`Get user profile`, async () => {
    // 获取其他用户的信息
    const profileResp = await request(app.getHttpServer())
      .get(`/user-profiles/${userAnyone.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const profile = profileResp.body;
    expect(profile).toBeDefined();
    expect(profile.membership).toBeUndefined();
    expect(userAnyone.id).toBe(profile.id);
  });

  it(`Get my membership`, async () => {
    // 获取当前登录用户的信息
    const profileResp = await request(app.getHttpServer())
      .get(`/membership`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const _membership = profileResp.body;
    expect(_membership).toBeDefined();
    expect(_membership.id).toBe(membership.id);
  });

  it(`List membership changes`, async () => {
    // 获取会员续费记录列表
    const listPaymentsResp = await request(app.getHttpServer())
      .get(`/membership-changes`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const paymentList = listPaymentsResp.body;
    expect(paymentList).toBeDefined();
    // 订阅会自动触发一次 payment 创建
    expect(paymentList).toHaveLength(2);
  });

  it(`Get membership change`, async () => {
    // 获取会员续费记录详情(成功)
    const paymentResp = await request(app.getHttpServer())
      .get(`/membership-changes/${payment.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const paymentFounded = paymentResp.body;
    expect(paymentFounded).toBeDefined();
    expect(paymentFounded.id).toBe(payment.id);

    // 获取会员续费记录详情失败（无权限）
    await request(app.getHttpServer())
      .get(`/membership-changes/${payment.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });

  it(`Sign push token`, async () => {
    // restictToken
    const restictResp = await request(app.getHttpServer())
      .post(`/sign-push-token`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const restictToken = restictResp.body;
    expect(restictToken).toBeDefined();
    expect(restictToken.token).toBeDefined();
  });
});

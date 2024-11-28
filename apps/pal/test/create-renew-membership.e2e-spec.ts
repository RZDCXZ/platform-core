import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { delay } from 'src/lib/lang/time';
import { MembershipService } from 'src/membership';
import { OrderService } from 'src/order';
import { PlanChannel, PlanPeriod, PlanService, PlanType } from 'src/plan';
import { SubscriptionService } from 'src/subscription';
import { PalUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

const randomString = () => Math.random().toString(36).substring(7);

describe('create or renew membership (e2e)', () => {
  let app: INestApplication;
  let planService: PlanService;
  let subscriptionService: SubscriptionService;
  let orderService: OrderService;
  let membershipService: MembershipService;
  let user: PalUser;
  let token: string;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = `${settings.mongo.test}/create-renew-membership-e2e`;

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
    await app.init();

    planService = moduleFixture.get<PlanService>(PlanService);
    subscriptionService =
      moduleFixture.get<SubscriptionService>(SubscriptionService);
    orderService = moduleFixture.get<OrderService>(OrderService);
    membershipService = moduleFixture.get<MembershipService>(MembershipService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  // 开通会员
  it(`Create membership`, async () => {
    const plan = await planService.create({
      name: 'test plan name',
      channelItems: [{ channel: PlanChannel.TEST, config: 'sss' }],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: '20',
      discountPrice: '18.9',
      firsttimePrice: '10.9',
      enableFirsttimePrice: true,
    });
    await orderService.create({
      uid: user.id,
      planId: plan.id,
      channel: PlanChannel.TEST,
      externalId: randomString(),
    });

    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(500);
    const membership = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership.expireAt).diff(dayjs().startOf('days'), 'months'),
    ).toEqual(1);
  });

  // // 使用uid 开通会员
  it('create membership by uid', async () => {
    const resp = await request(app.getHttpServer())
      .post('/memberships/@getByUser')
      .send({
        uid: user.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);
    expect(resp.body).toBeDefined();
    expect(resp.body.uid).toEqual(user.id);
    expect(resp.body.active).toBe(false);
  });

  // 续费有效期内的会员
  it(`Renew valid membership`, async () => {
    const validMembership = await membershipService.create({
      uid: user.id,
    });
    validMembership.expiryUnixSec = dayjs().add(1, 'month').unix();
    await validMembership.save();
    const plan = await planService.create({
      name: 'test plan name',
      channelItems: [{ channel: PlanChannel.TEST, config: 'sss' }],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.QUARTER,
      originalPrice: '20',
      discountPrice: '18.9',
      firsttimePrice: '10.9',
      enableFirsttimePrice: true,
    });
    await orderService.create({
      uid: user.id,
      planId: plan.id,
      channel: PlanChannel.TEST,
      externalId: randomString(),
    });
    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(500);
    const membership = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership.expireAt).diff(
        dayjs(validMembership.expireAt),
        'months',
      ),
    ).toEqual(3);
  });

  // 续费过期会员
  it(`Renew overdue membership`, async () => {
    const membership = await membershipService.create({
      uid: user.id,
    });
    membership.expiryUnixSec = dayjs().subtract(1, 'month').unix();
    await membership.save();
    const plan = await planService.create({
      name: 'test plan name',
      channelItems: [{ channel: PlanChannel.TEST, config: 'sss' }],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.YEAR,
      originalPrice: '20',
      discountPrice: '18.9',
      firsttimePrice: '10.9',
      enableFirsttimePrice: true,
    });
    await subscriptionService.create({
      uid: user.id,
      planId: plan.id,
      nextRenewAt: dayjs().add(1, 'month').toDate(),
      channel: PlanChannel.TEST,
    });

    // 续费会员是通过事件触发的，事件是异步函数，因此这里需要 await 一下，等待会员延期成功
    await delay(500);
    const membership1 = await membershipService.getByUId(user.id);
    expect(
      dayjs(membership1.expireAt).diff(dayjs(membership.expireAt), 'years'),
    ).toEqual(1);
  });
});

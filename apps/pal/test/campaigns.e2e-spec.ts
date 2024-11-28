import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { Plan, PlanChannel, PlanPeriod, PlanService, PlanType } from 'src/plan';

import { mockUser } from './factory/user';

describe('device gift card campaigns (e2e)', () => {
  let app: INestApplication;
  let planService: PlanService;
  let token: string;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;
  let plan: Plan;

  beforeAll(async () => {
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
    authClient = moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    token = userMocked.token;

    plan = await planService.create({
      name: 'test plan name',
      channelItems: [{ channel: PlanChannel.DEVICE_GIFT_CARD, config: 'sss' }],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: '20',
      discountPrice: '18.9',
      firsttimePrice: '10.9',
      enableFirsttimePrice: true,
    });
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  it('should create a device gift card campaign', async () => {
    const resp = await request(app.getHttpServer())
      .post('/campaigns')
      .send({
        gtmLabels: ['label1', 'label2'],
        expireAt: dayjs().add(1, 'day').toISOString(),
        quantity: 100,
        planId: plan.id,
        name: 'test',
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    expect(resp.body.gtmLabels).toEqual(['label1', 'label2']);
    expect(resp.body.expireAt).not.toBeNull();
    expect(resp.body.freePlan).toBeDefined();

    // should list by freePlan.id
    const listResp = await request(app.getHttpServer())
      .get('/campaigns')
      .query({ 'freePlan.id': plan.id })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(listResp.body.length).toBe(1);
  });

  it('should list device gift card campaigns by gtmLabels', async () => {
    await request(app.getHttpServer())
      .post('/campaigns')
      .send({
        gtmLabels: ['special-label1', 'special-label2'],
        expireAt: dayjs().add(1, 'day').toISOString(),
        quantity: 100,
        name: 'test',
        planId: plan.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    await request(app.getHttpServer())
      .post('/campaigns')
      .send({
        gtmLabels: ['special-label3', 'special-label4'],
        expireAt: dayjs().add(1, 'day').toISOString(),
        quantity: 100,
        name: 'test',
        planId: plan.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    // find one with special-label1 and special-label2
    let resp = await request(app.getHttpServer())
      .get('/campaigns')
      .query({ gtmLabels: ['special-label1', 'special-label2'] })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(resp.body.length).toBe(1);

    resp = await request(app.getHttpServer())
      .get('/campaigns')
      .query({ gtmLabels: ['special-label2', 'special-label3'] })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(resp.body.length).toBe(2);
  });
});

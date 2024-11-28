import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  Feedback,
  FeedbackType,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppFeedback } from 'src/feedback';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('Feedbacks (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let otheruser: PalAppUser;
  let token: string;
  let otherToken: string;
  let mongod: MongoMemoryServer;
  let feedback: Feedback;
  let otherFeedback: Feedback;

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
    otheruser = otherUserMocked.user;
    otherToken = otherUserMocked.token;
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      if (feedback?.id) {
        await palClient.deleteFeedback({ feedbackId: feedback.id });
      }

      if (otherFeedback?.id) {
        await palClient.deleteFeedback({ feedbackId: otherFeedback.id });
      }
    } catch (error) {
      console.log(error);
    }
  });

  it('should create and list a wish feedback', async () => {
    const createResp = await request(app.getHttpServer())
      .post('/feedbacks')
      .send({
        content: faker.lorem.sentence(),
        type: FeedbackType.APP_WISH_LIST,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    feedback = PalAppFeedback.transToInstance(createResp.body);
    expect(feedback).toBeDefined();
    expect(feedback.uid).toBe(user.id);

    const otherCreateResp = await request(app.getHttpServer())
      .post('/feedbacks')
      .send({
        content: faker.lorem.sentence(),
        type: FeedbackType.APP_WISH_LIST,
      })
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    otherFeedback = PalAppFeedback.transToInstance(otherCreateResp.body);
    expect(otherFeedback).toBeDefined();
    expect(otherFeedback.uid).toBe(otheruser.id);

    // list withour other user
    const listResp = await request(app.getHttpServer())
      .get('/feedbacks')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    const wishes = listResp.body;
    expect(wishes.length).toBe(1);
    expect(wishes[0].id).toBe(feedback.id);
    expect(wishes[0].uid).toBe(user.id);
    expect(wishes[0].content).toBe(feedback.content);
  });
});

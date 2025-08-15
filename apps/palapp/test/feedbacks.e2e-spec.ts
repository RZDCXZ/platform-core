import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import { deleteFeedback, Feedback } from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { FeedbackModule, FeedbackTypeEnum, PalAppFeedback } from "src/feedback";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("Feedbacks (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otheruser: PalAppUser;
  let token: string;
  let otherToken: string;
  let feedback: Feedback;
  let otherFeedback: Feedback;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-feedbacks-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        FeedbackModule,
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
    otheruser = otherUserMocked.user;
    otherToken = otherUserMocked.token;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      if (feedback?.id) {
        await deleteFeedback({ path: { feedbackId: feedback.id } });
      }

      if (otherFeedback?.id) {
        await deleteFeedback({ path: { feedbackId: otherFeedback.id } });
      }
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("should create and list a wish feedback", async () => {
    const createResp = await request(app.getHttpServer())
      .post("/feedbacks")
      .send({
        content: faker.lorem.sentence(),
        type: FeedbackTypeEnum.APP_WISH_LIST,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    feedback = PalAppFeedback.transToInstance(createResp.body);
    expect(feedback).toBeDefined();
    expect(feedback.uid).toBe(user.id);

    const otherCreateResp = await request(app.getHttpServer())
      .post("/feedbacks")
      .send({
        content: faker.lorem.sentence(),
        type: FeedbackTypeEnum.APP_WISH_LIST,
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    otherFeedback = PalAppFeedback.transToInstance(otherCreateResp.body);
    expect(otherFeedback).toBeDefined();
    expect(otherFeedback.uid).toBe(otheruser.id);

    // list withour other user
    const listResp = await request(app.getHttpServer())
      .get("/feedbacks")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const wishes = listResp.body;
    expect(wishes.length).toBe(1);
    expect(wishes[0].id).toBe(feedback.id);
    expect(wishes[0].uid).toBe(user.id);
    expect(wishes[0].content).toBe(feedback.content);
  });
});

import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { seconds, ThrottlerModule } from "@nestjs/throttler";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import { ThrottlerStorageRedisService } from "nestjs-throttler-storage-redis";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { dayjs } from "src/lib/dayjs";
import { UserModule } from "src/user";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("AppCheckIn (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-app-check-in-e2e`;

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
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  it("app checkIn", async () => {
    const expectResult = {
      type: "DAILY_APP_CHECK_IN",
      checkInAt: dayjs().tz().startOf("day").toISOString(),
      userId: user.id,
    };
    const appCheckInResp = await request(app.getHttpServer())
      .post("/app-check-in")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const appCheckInResult = appCheckInResp.body;

    expect(appCheckInResult).toBeDefined();
    expect(appCheckInResult).toMatchObject(expectResult);

    const userCheckInRecordsResp = await request(app.getHttpServer())
      .get("/user-check-in-records?_sort=-createAt")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const userCheckInRecords = userCheckInRecordsResp.body;
    expect(userCheckInRecords).toBeDefined();
    expect(userCheckInRecords[0]).toMatchObject(expectResult);

    const pointBalanceChangesResp = await request(app.getHttpServer())
      .get("/point-balance-changes?_sort=-createAt")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const pointBalanceChanges = pointBalanceChangesResp.body;
    expect(pointBalanceChanges).toBeDefined();
    expect(pointBalanceChanges[0]).toMatchObject({
      type: "USER_POINT_ADDED",
      payload: JSON.stringify({
        userId: user.id,
        type: "USER_CHECK_IN",
        userCheckInRecordId: userCheckInRecords[0].id,
        amount: settings.checkInPoint,
        description: "用户打卡",
      }),
    });
  });
});

import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { delay } from "@repo/ts-utils/time";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { settings } from "src/config";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";
import { MembershipModule, MembershipService } from "src/membership";
import { SubscriptionModule } from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { PalUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("user check in (e2e)", () => {
  let app: INestApplication;
  let membershipService: MembershipService;
  let deviceLogService: DeviceLogService;
  let user: PalUser;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/user-check-in-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        MembershipModule,
        DeviceLogModule,
        EventEmitterModule.forRoot(),
        SubscriptionModule,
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
    membershipService = moduleFixture.get<MembershipService>(MembershipService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 用户打卡
  it("use check in", async () => {
    const membership = await membershipService.create({
      uid: user.id,
      pointBalance: 500,
    });

    const createUserCheckInRecordDto = {
      userId: user.id,
      type: "DAILY_APP_CHECK_IN",
      checkInAt: new Date("2022-01-01T00:00:00.000Z"),
    };

    const createResp = await request(app.getHttpServer())
      .post("/user-check-in-records")
      .send(createUserCheckInRecordDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(createResp.statusCode).toBe(201);
    const createResult = createResp.body;
    expect(createResult).toBeDefined();

    expect(createResult).toMatchObject({
      ...createUserCheckInRecordDto,
      checkInAt: createUserCheckInRecordDto.checkInAt.toISOString(),
    });

    let membershipResult = await membershipService.get(membership.id);
    expect(membershipResult.pointBalance).toStrictEqual(settings.checkInPoint + 500);
    await delay(1000);
    // 校验Log
    let logs = await deviceLogService.list({
      type: [DeviceLogType.USER_POINT_ADDED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        userId: user.id,
        type: "USER_CHECK_IN",
        userCheckInRecordId: createResult.id,
        amount: settings.checkInPoint,
        description: "用户打卡",
      }),
    );

    // 通过 membership 接口调整积分
    const subtractPointDto = {
      amount: 100,
      type: UserPointUpdateType.USER_CHECK_IN,
    };
    // 缺少 userCheckInRecordId
    await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@subtractPoint`)
      .send(subtractPointDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
    // userCheckInRecordId 不存在
    await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@subtractPoint`)
      .send({
        ...subtractPointDto,
        userCheckInRecordId: "123",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
    const subtractResp = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@subtractPoint`)
      .send({
        ...subtractPointDto,
        userCheckInRecordId: createResult.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(subtractResp.statusCode).toBe(200);
    const subtractResult = subtractResp.body;
    expect(subtractResult).toBeDefined();
    expect(subtractResult.pointBalance).toStrictEqual(
      (settings.checkInPoint + 500) - 100,
    );
    await delay(1000);
    // 校验Log
    logs = await deviceLogService.list({
      type: [DeviceLogType.USER_POINT_SUBTRACTED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        userId: user.id,
        type: "USER_CHECK_IN",
        userCheckInRecordId: createResult.id,
        amount: 100,
        description: "用户打卡",
      }),
    );

    const deleteResp = await request(app.getHttpServer())
      .delete(`/user-check-in-records/${createResult.id}`)
      .send({})
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(deleteResp.statusCode).toBe(200);

    membershipResult = await membershipService.get(membership.id);
    expect(membershipResult.pointBalance).toStrictEqual(400);

    await delay(1000);
    // 校验Log
    logs = await deviceLogService.list({
      type: [DeviceLogType.USER_POINT_SUBTRACTED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        userId: user.id,
        type: "USER_CHECK_IN",
        userCheckInRecordId: createResult.id,
        amount: settings.checkInPoint,
        description: "用户打卡",
      }),
    );
  });
});

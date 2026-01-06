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

describe("membership adjust user point (e2e)", () => {
  let app: INestApplication;
  let membershipService: MembershipService;
  let deviceLogService: DeviceLogService;
  let user: PalUser;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-membership-adjust-user-point-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        EventEmitterModule.forRoot(),
        MembershipModule,
        DeviceLogModule,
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

  // 更新用户积分
  it("adjust membership user points", async () => {
    const membership = await membershipService.create({
      uid: user.id,
    });
    const addPointDto = {
      amount: 100,
      type: UserPointUpdateType.ADJUST,
    };
    const addResp = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@addPoint`)
      .send(addPointDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(addResp.statusCode).toBe(200);
    const addResult = addResp.body;
    expect(addResult).toBeDefined();
    expect(addResult.pointBalance).toStrictEqual(100);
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
        type: "ADJUST",
        amount: 100,
        description: "管理员调整",
      }),
    );

    const subtractPointDto = {
      amount: 50,
      type: UserPointUpdateType.ADJUST,
    };
    const subtractResp = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@subtractPoint`)
      .send(subtractPointDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(subtractResp.statusCode).toBe(200);
    const subtractResult = subtractResp.body;
    expect(subtractResult).toBeDefined();
    expect(subtractResult.pointBalance).toStrictEqual(50);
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
        type: "ADJUST",
        amount: 50,
        description: "管理员调整",
      }),
    );
  });
});

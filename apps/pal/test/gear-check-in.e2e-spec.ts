import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { createSession } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { delay, splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import { settings } from "src/config";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";
import { GearCheckInRecordModule } from "src/gear-check-in-record/gear-check-in-record.module";
import { MembershipModule, MembershipService } from "src/membership";
import { PresetPromptModule } from "src/preset-prompt";
import { SubscriptionModule } from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { PalUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule, VirtualDeviceService } from "src/virtual-device";

import { generateSn } from "./factory";
import { mockUser } from "./factory/user";

describe("gear check in (e2e)", () => {
  let app: INestApplication;
  let membershipService: MembershipService;
  let deviceLogService: DeviceLogService;
  let virtualDeviceService: VirtualDeviceService;
  let user: PalUser;
  let token: string;
  const mongoUrl = `${settings.mongo.testBaseUrl}/gear-check-in-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        EventEmitterModule.forRoot(),
        MembershipModule,
        DeviceLogModule,
        VirtualDeviceModule,
        GearCheckInRecordModule,
        PresetPromptModule,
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
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 设备打卡
  it("gear check in", async () => {
    const membership = await membershipService.create({
      uid: user.id,
    });

    const eid = faker.string.uuid();
    const sn = generateSn();
    const gearResp = await createProjectGear({
      path: {
        projectKeyOrId: settings.aiot.project.key,
      },
      body: {
        eid,
        sn,
      },
    });
    const gear = gearResp.data;

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid: user.id,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
    });

    await virtualDeviceService.bindDevice(virtualDevice.id, eid);
    const createGearCheckInRecordDto = {
      gearId: gear.id,
      type: "DAILY_FIRST_CHAT",
      checkInAt: new Date("2022-01-01T00:00:00.000Z"),
    };

    const createResp = await request(app.getHttpServer())
      .post("/gear-check-in-records")
      .send(createGearCheckInRecordDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(createResp.statusCode).toBe(201);
    const createResult = createResp.body;
    expect(createResult).toBeDefined();

    expect(createResult).toMatchObject({
      ...createGearCheckInRecordDto,
      checkInAt: createGearCheckInRecordDto.checkInAt.toISOString(),
      virtualDeviceId: virtualDevice.id,
      userId: user.id,
    });

    let membershipResult = await membershipService.get(membership.id);
    expect(membershipResult.pointBalance).toStrictEqual(settings.checkInPoint);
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
        type: "GEAR_CHECK_IN",
        gearId: gear.id,
        virtualDeviceId: virtualDevice.id,
        gearCheckInRecordId: createResult.id,
        amount: settings.checkInPoint,
      }),
    );

    // 通过 membership 接口调整积分
    const addPointDto = {
      amount: 100,
      type: UserPointUpdateType.GEAR_CHECK_IN,
    };
    // 缺少 gearCheckInRecordId
    await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@addPoint`)
      .send(addPointDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
    // gearCheckInRecord 不存在
    await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@addPoint`)
      .send({
        ...addPointDto,
        gearCheckInRecordId: "123",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
    const addResp = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/@addPoint`)
      .send({
        ...addPointDto,
        gearCheckInRecordId: createResult.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(addResp.statusCode).toBe(200);
    const addResult = addResp.body;
    expect(addResult).toBeDefined();
    expect(addResult.pointBalance).toStrictEqual(settings.checkInPoint + 100);
    await delay(1000);
    // 校验Log
    logs = await deviceLogService.list({
      type: [DeviceLogType.USER_POINT_ADDED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        userId: user.id,
        type: "GEAR_CHECK_IN",
        gearCheckInRecordId: createResult.id,
        gearId: gear.id,
        virtualDeviceId: virtualDevice.id,
        amount: 100,
      }),
    );

    const deleteResp = await request(app.getHttpServer())
      .delete(`/gear-check-in-records/${createResult.id}`)
      .send({})
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(deleteResp.statusCode).toBe(200);

    membershipResult = await membershipService.get(membership.id);
    expect(membershipResult.pointBalance).toStrictEqual(100);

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
        type: "GEAR_CHECK_IN",
        gearId: gear.id,
        virtualDeviceId: virtualDevice.id,
        gearCheckInRecordId: createResult.id,
        amount: settings.checkInPoint,
      }),
    );
  });
});

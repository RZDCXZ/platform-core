import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createAchievementProgress,
  createVirtualDevice,
  deleteAchievementProgress,
  deleteVirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { FieldNullMiddleware } from "src/common/field-null.middleware";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";
import {
  PalAppAchievementProgress,
  PalAppVirtualDevice,
  ProgressStatusEnum,
  VirtualDeviceModule,
} from "src/virtual-device";

import { mockUser } from "./factory/user";

describe("Achievement progress (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otheruser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let achievementProgress: PalAppAchievementProgress;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-achievement-progress-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        VirtualDeviceModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(new FieldNullMiddleware().use);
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

    const virtualDeviceResp = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = PalAppVirtualDevice.transToInstance(virtualDeviceResp.data);

    const virtualDeviceResp1 = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice1 = PalAppVirtualDevice.transToInstance(
      virtualDeviceResp1.data,
    );

    const achievementProgressResp = await createAchievementProgress({
      body: {
        achievementId: new Types.ObjectId().toString(),
        achievementTypeId: new Types.ObjectId().toString(),
        virtualDeviceId: virtualDevice.id,
        uid: user.id,
        progress: faker.number.int({
          min: 0,
          max: 100,
        }),
        status: ProgressStatusEnum.FINISHED,
      },
    });
    achievementProgress = PalAppAchievementProgress.transToInstance(
      achievementProgressResp.data,
    );
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otheruser.id } });
      await deleteVirtualDevice({
        path: {
          virtualDeviceId: virtualDevice.id,
        },
      });
      await deleteVirtualDevice({
        path: {
          virtualDeviceId: virtualDevice1.id,
        },
      });
      await deleteAchievementProgress({
        path: {
          achievementProgressId: achievementProgress.id,
        },
      });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List achievement progress", async () => {
    // 获取成就进度列表(无数据)
    const listAchievementProgressResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/achievements`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const AchievementProgressList = listAchievementProgressResp.body;
    expect(AchievementProgressList).toBeDefined();
    expect(AchievementProgressList).toHaveLength(0);

    // 获取成就进度列表
    const listAchievementProgressResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/achievements`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const AchievementProgressList1 = listAchievementProgressResp1.body;
    expect(AchievementProgressList1).toBeDefined();
    expect(AchievementProgressList1).toHaveLength(1);
    expect(AchievementProgressList1[0].achievement).toBeUndefined();
    expect(AchievementProgressList1[0].achievementType).toBeUndefined();

    // 获取成就进度列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/achievements`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });

  it("Get achievement progress", async () => {
    // 获取成就进度(成功)
    const achievementProgressResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/achievements/${achievementProgress.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const achievementProgressFounded = achievementProgressResp.body;
    expect(achievementProgressFounded).toBeDefined();
    expect(achievementProgressFounded.id).toBe(achievementProgress.id);
    expect(achievementProgressFounded.achievement).toBeUndefined();
    expect(achievementProgressFounded.achievementType).toBeUndefined();

    // 获取成就进度(虚拟设备不匹配)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice1.id}/achievements/${achievementProgress.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 获取成就进度(无权限)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/reports/${achievementProgress.id}`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });
});

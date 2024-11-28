import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  CoreAPIClient as PalCoreAPIClient,
  ProgressStatus,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Types } from 'mongoose';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppUser } from 'src/user/entities/user.entity';
import {
  PalAppAchievementProgress,
  PalAppVirtualDevice,
} from 'src/virtual-device';

import { mockUser } from './factory/user';

describe('Achievement progress (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let otheruser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let achievementProgress: PalAppAchievementProgress;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/achievement-progress-e2e';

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

    const virtualDeviceResp = await palClient.createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = PalAppVirtualDevice.transToInstance(virtualDeviceResp.data);

    const virtualDeviceResp1 = await palClient.createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice1 = PalAppVirtualDevice.transToInstance(
      virtualDeviceResp1.data,
    );

    const achievementProgressResp = await palClient.createAchievementProgress({
      body: {
        achievementId: new Types.ObjectId().toString(),
        achievementTypeId: new Types.ObjectId().toString(),
        virtualDeviceId: virtualDevice.id,
        uid: user.id,
        progress: faker.number.int({ min: 0, max: 100 }),
        status: ProgressStatus.FINISHED,
      },
    });
    achievementProgress = PalAppAchievementProgress.transToInstance(
      achievementProgressResp.data,
    );
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: otheruser.id });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice.id,
      });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice1.id,
      });
      await palClient.deleteAchievementProgress({
        AchievementProgressId: achievementProgress.id,
      });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List achievement progress`, async () => {
    // 获取成就进度列表(无数据)
    const listAchievementProgressResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/achievements`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const AchievementProgressList = listAchievementProgressResp.body;
    expect(AchievementProgressList).toBeDefined();
    expect(AchievementProgressList).toHaveLength(0);

    // 获取成就进度列表
    const listAchievementProgressResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/achievements`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const AchievementProgressList1 = listAchievementProgressResp1.body;
    expect(AchievementProgressList1).toBeDefined();
    expect(AchievementProgressList1).toHaveLength(1);

    expect(AchievementProgressList1[0].achievement).toBeUndefined();
    expect(AchievementProgressList1[0].achievementType).toBeUndefined();

    // 获取成就进度列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/achievements`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });

  it(`Get achievement progress`, async () => {
    // 获取成就进度(成功)
    const achievementProgressResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/achievements/${achievementProgress.id}`,
      )
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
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
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(404);

    // 获取成就进度(无权限)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/reports/${achievementProgress.id}`,
      )
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });
});

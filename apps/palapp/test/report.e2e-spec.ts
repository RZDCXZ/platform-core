import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import { CoreAPIClient as PalCoreAPIClient } from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppUser } from 'src/user/entities/user.entity';
import { PalAppVirtualDevice } from 'src/virtual-device';
import { PalAppReport } from 'src/virtual-device/entities/report.entity';

import { mockUser } from './factory/user';

describe('Report (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let report: PalAppReport;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/report-e2e';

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
    otherUser = otherUserMocked.user;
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

    const reportResp = await palClient.createReport({
      body: {
        virtualDeviceId: virtualDevice.id,
        uid: user.id,
        title: 'title',
      },
    });
    report = PalAppReport.transToInstance(reportResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: otherUser.id });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice.id,
      });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice1.id,
      });
      await palClient.deleteReport({ reportId: report.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List reports`, async () => {
    // 获取报告列表(无数据)
    const listReportResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/reports`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const reportList = listReportResp.body;
    expect(reportList).toBeDefined();
    expect(reportList).toHaveLength(0);

    // 获取报告列表
    const listReportResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const reportList1 = listReportResp1.body;
    expect(reportList1).toBeDefined();
    expect(reportList1).toHaveLength(1);

    // 获取报告列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });

  it(`Get report`, async () => {
    // 获取报告(成功)
    const reportResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports/${report.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const reportFounded = reportResp.body;
    expect(reportFounded).toBeDefined();
    expect(reportFounded.id).toBe(report.id);

    // 获取报告(虚拟设备不匹配)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/reports/${report.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(404);

    // 获取报告(无权限)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports/${report.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });
});

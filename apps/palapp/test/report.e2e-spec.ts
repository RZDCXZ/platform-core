import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createReport,
  createVirtualDevice,
  deleteReport,
  deleteVirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";
import { PalAppVirtualDevice, VirtualDeviceModule } from "src/virtual-device";
import {
  PalAppReport,
  ReportStatusEnum,
} from "src/virtual-device/entities/report.entity";

import { mockUser } from "./factory/user";

describe("Report (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let report: PalAppReport;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-report-e2e`;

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
    otherUser = otherUserMocked.user;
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

    const reportResp = await createReport({
      body: {
        virtualDeviceId: virtualDevice.id,
        title: "title",
        subtitle: "subtitle",
        status: ReportStatusEnum.RELEASED,
        startAt: new Date(),
      },
    });
    report = PalAppReport.transToInstance(reportResp.data);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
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
      await deleteReport({ path: { reportId: report.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List reports", async () => {
    // 获取报告列表(无数据)
    const listReportResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/reports`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const reportList = listReportResp.body;
    expect(reportList).toBeDefined();
    expect(reportList).toHaveLength(0);

    // 获取报告列表
    const listReportResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const reportList1 = listReportResp1.body;
    expect(reportList1).toBeDefined();
    expect(reportList1).toHaveLength(1);

    // 获取报告列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });

  it("Get report", async () => {
    // 获取报告(成功)
    const reportResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports/${report.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const reportFounded = reportResp.body;
    expect(reportFounded).toBeDefined();
    expect(reportFounded.id).toBe(report.id);

    // 获取报告(虚拟设备不匹配)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/reports/${report.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 获取报告(无权限)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/reports/${report.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });
});

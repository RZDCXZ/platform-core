import { INestApplication } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AccessControlModule, PalAccessControlGuard } from "src/access-control";
import { AuthModule } from "src/auth";
import { settings } from "src/config";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { HelloController } from "src/hello.controller";
import { InvitationModule, InvitationService } from "src/invitation";

import { mockUser } from "./factory";

describe("Access control (e2e)", () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let invitationService: InvitationService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-access-control-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AccessControlModule,
        AuthModule,
        InvitationModule,
        EventEmitterModule.forRoot(),
        DeviceLogModule,
      ],
      controllers: [HelloController],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
        {
          provide: APP_GUARD,
          useFactory: (reflector, accessControlService) =>
            new PalAccessControlGuard(reflector, accessControlService),
          inject: [Reflector, AccessControlService],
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
      .overrideProvider(AccessControlService)
      .useFactory({
        factory: () => {
          const accessControlService = new AccessControlService();
          jest
            .spyOn(accessControlService, "loadAccessRouteMap")
            .mockReturnValue({
              "*, *": "sys:root,sys:service,pal:admin",
              "GET, /invitations/*": "pal:user",
              "GET, /invitations": "!pal:user",
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    invitationService = moduleFixture.get<InvitationService>(InvitationService);
  });

  afterEach(async () => {
    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("access control for public api", async () => {
    await request(app.getHttpServer())
      .get("/hello")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
  });

  it("access control for protected api", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;

    const invitation = await invitationService.create({
      createBy: user.id,
      virtualDeviceId: new Types.ObjectId().toString(),
    });

    // 认证失败
    await request(app.getHttpServer())
      .get("/invitations")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get("/invitations")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { super: true },
          {
            expiresIn: "5m",
            subject: new Types.ObjectId().toString(),
          },
        )}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/invitations/${invitation.id}`)
      .send({
        createBy: new Types.ObjectId().toString(),
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pal:user"] },
          {
            expiresIn: "5m",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/invitations/${invitation.id}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pal:user"] },
          {
            expiresIn: "5m",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get("/invitations")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["user"] },
          {
            expiresIn: "5m",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get("/invitations")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pal:user"] },
          {
            expiresIn: "5m",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);
  });
});

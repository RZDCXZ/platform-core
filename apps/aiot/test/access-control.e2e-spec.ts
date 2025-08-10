import { INestApplication } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { Connection, Types } from "mongoose";
import request from "supertest";

import {
  AccessControlModule,
  AiotAccessControlGuard,
} from "src/access-control";
import { AuthModule } from "src/auth";
import { HelloController } from "src/hello.controller";
import { ProjectModule, ProjectService } from "src/project";

import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { settings } from "../src/config/settings";

describe("Access control (e2e)", () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let projectService: ProjectService;
  const mongoUrl = `${settings.mongo.testBaseUrl}/aiot-access-control-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        ProjectModule,
        AccessControlModule,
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
            new AiotAccessControlGuard(reflector, accessControlService),
          inject: [Reflector, AccessControlService],
        },
      ],
    })
      .overrideProvider(AccessControlService)
      .useFactory({
        factory: () => {
          const accessControlService = new AccessControlService();
          jest
            .spyOn(accessControlService, "loadAccessRouteMap")
            .mockReturnValue({
              "*, *": "sys:root,sys:service,aiot:admin",
              "GET, /projects/*": "aiot:project_manager",
              "GET, /projects": "!aiot:user",
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    projectService = moduleFixture.get<ProjectService>(ProjectService);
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
    const project = await projectService.create(
      new Types.ObjectId().toString(),
      {
        name: "test",
        key: "key",
      },
    );

    // 认证失败
    await request(app.getHttpServer())
      .get("/projects")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get("/projects")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { super: true },
          {
            expiresIn: "10s",
            subject: new Types.ObjectId().toString(),
          },
        )}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/projects/${project.id}`)
      .send({
        name: "project",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["aiot:project_manager"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/projects/${project.id}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["aiot:project_manager"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get(`/projects/${project.id}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get("/projects")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["aiot:user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);
  });
});

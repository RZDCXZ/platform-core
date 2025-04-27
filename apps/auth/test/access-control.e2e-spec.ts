import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { Connection } from "mongoose";
import request from "supertest";

import { AppModule } from "src/app.module";
import { settings } from "src/config/settings";
import { UserDocument, UserService } from "src/user";

describe("Access control (e2e)", () => {
  let app: INestApplication;
  let userService: UserService;
  let jwtService: JwtService;
  let user: UserDocument;

  const mongoUrl = `${settings.mongo.testBaseUrl}/auth-access-control-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AppModule],
    })
      .overrideProvider(AccessControlService)
      .useFactory({
        factory: () => {
          const accessControlService = new AccessControlService();
          jest
            .spyOn(accessControlService, "loadAccessRouteMap")
            .mockReturnValue({
              "*, *": "sys:root,sys:service,auth:admin",
              "GET, /users": "auth:user_manager",
              "GET, /users/*": "auth:user_manager",
              "GET, /me/*": "!user",
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userService = moduleFixture.get<UserService>(UserService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    user = await userService.upsert({
      username: "test-user",
      ns: "test-ns",
      roles: [],
    });
    user.password = "test123";
    await user.save();
  });

  afterEach(async () => {
    await (app.get(getConnectionToken()) as Connection).db.dropDatabase();
    await app.close();
  });

  it(`access control for public api`, async () => {
    await request(app.getHttpServer())
      .post("/me/@login")
      .send({
        scope: "test-ns",
        login: user.username,
        password: "test123",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
  });

  it(`access control for protected api`, async () => {
    // 认证失败
    await request(app.getHttpServer())
      .get("/users")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get("/sessions")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign({ super: true }, { expiresIn: "10s", subject: "xxxx" })}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/users/${user.id}`)
      .send({
        password: "^tR123456",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["auth:user_manager"] },
          { expiresIn: "10s", subject: "xxxx" },
        )}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/users/${user.id}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["auth:user_manager"] },
          { expiresIn: "10s", subject: "xxxx" },
        )}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get("/users")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign({ roles: ["user"] }, { expiresIn: "10s", subject: "xxxx" })}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get("/me/info")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign({ roles: ["user"] }, { expiresIn: "10s", subject: "xxxx" })}`,
      )
      .expect(403);
  });
});

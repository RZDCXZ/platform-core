import fs from "fs";

import { INestApplication } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { lodash } from "@repo/ts-utils/lodash";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { settings } from "src/config/settings";
import { MeModule } from "src/me";
import { SessionModule, SessionService } from "src/session";
import { UserModule, UserService } from "src/user";

describe("Delete me (e2e)", () => {
  let app: INestApplication;
  let userService: UserService;
  let sessionService: SessionService;

  beforeEach(async () => {
    const mongoUrl = `${settings.mongo.testBaseUrl}/delete-me-e2e`;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        JwtModule.register({
          global: true,
          privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
          signOptions: {
            allowInsecureKeySizes: true,
            algorithm: "RS256",
            expiresIn: "60d",
          },
        }),
        AuthModule,
        UserModule,
        SessionModule,
        MeModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userService = moduleFixture.get<UserService>(UserService);
    sessionService = moduleFixture.get<SessionService>(SessionService);
  });

  afterEach(async () => {
    await (app.get(getConnectionToken()) as Connection).db.dropDatabase();
    await app.close();
  });

  it("clear user", async () => {
    const user = await userService.upsert({
      username: "test-user",
      ns: "test-ns",
      email: "test@test.com",
      phone: "1234567890",
      roles: ["user", "role2"],
    });
    user.password = "test123";
    await user.save();

    const loginResp = await request(app.getHttpServer())
      .post("/me/@login")
      .send({
        scope: "test-ns",
        login: user.username,
        password: "test123",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const token = loginResp.body.token;

    let sessions = await sessionService.listByUser(user.id);
    expect(sessions.length).toBe(1);

    await request(app.getHttpServer())
      .delete("/me")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    const userCleared = await userService.get(user.id);

    expect(userCleared.email).toBeUndefined();
    expect(userCleared.phone).toBeUndefined();
    expect(userCleared.dialingPrefix).toBeUndefined();
    expect(userCleared.roles.length).toBe(0);
    expect(lodash.startsWith(userCleared.username, "deleted_")).toBe(true);
    expect(userCleared.nickname).toBe("deleted_test@test.com");

    sessions = await sessionService.listByUser(user.id);
    expect(sessions.length).toBe(0);
  });
});

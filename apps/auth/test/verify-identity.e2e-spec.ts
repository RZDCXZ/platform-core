import fs from "fs";

import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtPayload } from "src/auth";
import { errCodes, Role } from "src/common";
import { settings } from "src/config/settings";
import { MeModule } from "src/me";
import { MongoErrorsInterceptor } from "src/mongo";
import { IdentityType, User, UserModule, UserService } from "src/user";

describe("Verify Identity (e2e)", () => {
  let app: INestApplication;
  let userService: UserService;
  let jwtService: JwtService;
  let token: string;
  let user: User;
  const mongoUrl = `${settings.mongo.testBaseUrl}/verify-identity`;

  beforeEach(async () => {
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
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());
    await app.init();

    userService = moduleFixture.get<UserService>(UserService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    user = await userService.upsert({
      username: "xxxxx",
      ns: "xxx",
    });
    const jwtpayload: JwtPayload = {
      roles: [Role.ADMIN],
      ns: "",
    };
    token = jwtService.sign(jwtpayload, {
      expiresIn: "10s",
      subject: user.id,
    });
  });

  afterEach(async () => {
    await (app.get(getConnectionToken()) as Connection).db.dropDatabase();
    await app.close();
  });

  it("Verify identity success", async () => {
    const name = "张三";
    const identity = "888888888888888888";
    const type = IdentityType.ID;

    const response = await request(app.getHttpServer())
      .post("/me/@verifyIdentity")
      .send({
        name,
        identity,
        type,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(response.body.name).toBe(name);
    expect(response.body.type).toBe(type);
    expect(response.body.verified).toBe(true);
    expect(response.body.verifyAt).toBeDefined();
  });

  it("Verify identity duplicate", async () => {
    const name = "张三";
    const identity = "888888888888888888";
    const type = IdentityType.ID;

    await userService.updateIdentity(user.id, {
      name,
      type,
    });

    const response = await request(app.getHttpServer())
      .post("/me/@verifyIdentity")
      .send({
        name,
        identity,
        type,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(409);

    expect(response.body.code).toBe(errCodes.IDENTITY_ALREADY_VERIFIED);
  });

  it("Verify identity failed", async () => {
    const name = "张三";
    const identity = "000000000000000000";
    const type = IdentityType.ID;

    const response = await request(app.getHttpServer())
      .post("/me/@verifyIdentity")
      .send({
        name,
        identity,
        type,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
    expect(response.body.code).toBe(errCodes.IDENTITY_VERIFY_FAILED);
  });

  it("Get info will response identity", async () => {
    const name = "张三";
    const type = IdentityType.ID;

    await userService.updateIdentity(user.id, {
      name,
      type,
    });

    const response = await request(app.getHttpServer())
      .get("/me/info")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(response.body.identity.name).toBe(name);
  });
});

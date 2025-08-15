import * as crypto from "crypto";
import fs from "fs";

import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
} from "@haivivi/aiot-sdk-ts-fetch";
import {
  deleteSession,
  refreshSession,
  SessionWithToken,
} from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtModule } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection } from "mongoose";
import request from "supertest";

import { AiotClientModule } from "src/aiot-client";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { settings } from "src/config";
import { DeviceAuthModule } from "src/device-auth";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis";

import { generateSn } from "./factory";

describe("refresh-token(e2e)", () => {
  let app: INestApplication;
  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-refresh-token-e2e`;
  let session: SessionWithToken;
  let gear: Gear;

  const device = {
    eid: faker.string.uuid(),
    sn: generateSn(),
    id: faker.database.mongodbObjectId(),
  };

  beforeEach(async () => {
    const { sn, eid } = device;
    const gearRes = await createProjectGear({
      path: { projectSearchCriteria: `key:${settings.aiot.project.key}` },
      body: {
        eid,
        sn,
      },
    });
    gear = gearRes.data;

    const sessionRes = await refreshSession({ body: { key: eid } });
    session = sessionRes.data;
  });

  afterEach(async () => {
    await deleteProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gear.id,
      },
    });
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        AiotClientModule,
        PalClientModule,
        DeviceAuthModule,
        EventEmitterModule.forRoot(),
        RedisModule,
        JwtModule.register({
          global: true,
          privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
          publicKey: fs.readFileSync("ssl/public.key", "utf-8"),
          signOptions: {
            allowInsecureKeySizes: true,
            algorithm: "RS256",
            expiresIn: "60d",
          },
        }),
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();
    app = moduleFixture.createNestApplication({ bodyParser: false });
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });
  describe("测试 @refresh 接口", () => {
    it("正常刷新并获取 token", async () => {
      const { sn, eid } = device;
      const req = {
        sn: sn,
        reqMilliSec: dayjs().valueOf(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/@refresh")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.expiryUnixSec).toBeDefined();
      expect(res.body.gearId).toBeDefined();
    });

    it("请求超时", async () => {
      const { sn, eid } = device;
      const req = {
        sn: sn,
        reqMilliSec: dayjs().subtract(6, "minute").valueOf(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/@refresh")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(403);
    });

    it("错误签名", async () => {
      const { sn } = device;
      const req = {
        sn: sn,
        reqMilliSec: dayjs().valueOf(),
      };
      const res = await request(app.getHttpServer())
        .post("/@refresh")
        .send(req)
        .set("x-body-signature", faker.string.alphanumeric())
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(401);
    });

    it("sn 不存在", async () => {
      const { eid } = device;
      const req = {
        sn: generateSn(),
        reqMilliSec: dayjs().valueOf(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/@refresh")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(404);
    });

    it("session 不存在", async () => {
      await deleteSession({ path: { sessionId: session.id } });
      const { sn, eid } = device;
      const req = {
        sn: sn,
        reqMilliSec: dayjs().valueOf(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/@refresh")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.expiryUnixSec).toBeDefined();
      expect(res.body.gearId).toBeDefined();
    });
  });
});

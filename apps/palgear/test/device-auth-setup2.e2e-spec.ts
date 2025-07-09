import * as crypto from "crypto";
import fs from "fs";

import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
  getProject,
} from "@haivivi/aiot-sdk-ts-fetch";
import {
  createSession,
  deleteSession,
  Namespace,
} from "@haivivi/auth-sdk-ts-fetch";
import {
  bindDevice,
  createVirtualDevice,
  deleteVirtualDevice,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtModule } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { Connection } from "mongoose";
import request from "supertest";

import { AiotClientModule } from "src/aiot-client";
import { AuthModule, JwtAuthGuard } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { settings } from "src/config";
import { DeviceAuthModule } from "src/device-auth";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis";

import { generateSn, mockUser, User } from "./factory";

describe.skip("device-auth-setup2 (e2e)", () => {
  let app: INestApplication;
  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-device-auth-setup-e2e`;
  let userMoked: {
    user: User;
    namespace: Namespace;
    token?: string;
    key?: string;
  };

  const device = {
    eid: faker.string.uuid(),
    sn: generateSn(),
    id: faker.database.mongodbObjectId(),
  };

  let gear: Gear;
  let virtualDevice: VirtualDevice;
  beforeEach(async () => {
    const { sn, eid } = device;
    const gearRes = await createProjectGear({
      path: { projectKeyOrId: settings.aiot.project.key },
      body: {
        eid,
        sn,
      },
    });
    gear = gearRes.data;
    const virtualDeviceRes = await createVirtualDevice({
      body: { uid: userMoked.user.id },
    });
    virtualDevice = virtualDeviceRes.data;
  });

  afterEach(async () => {
    await deleteProjectGear({
      path: {
        projectKeyOrId: settings.aiot.project.key,
        gearId: gear.id,
      },
    });
    await deleteVirtualDevice({
      path: { virtualDeviceId: virtualDevice.id },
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
    userMoked = await mockUser(true);
  });

  afterAll(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  describe("验证请求", () => {
    it("验证是否有签名", async () => {
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send({})
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(401);
      expect(res.body.code).toEqual("INVALID_SIGNATURE");
      expect(res.body.message).toEqual("Invalid signature");
    });

    it("验证输入参数是否符合要求", async () => {
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send({})
        .set("x-body-signature", "112345")
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(400);
      expect(res.body.error).toEqual("Bad Request");
    });

    it("验证设备是否存在(验证签名的前置条件)", async () => {
      const req = {
        sn: "123",
        timestampMilli: dayjs().valueOf().toString(),
      };
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", "112345")
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(404);
      expect(res.body.code).toEqual("GEAR_NOT_FOUND");
    });

    it("验证签名是否正确", async () => {
      const { sn } = device;
      const req = {
        sn,
        timestampMilli: dayjs().valueOf().toString(),
      };
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", "112345")
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      expect(res.status).toEqual(401);
      expect(res.body.code).toEqual("INVALID_SIGNATURE");
      expect(res.body.message).toEqual("Invalid signature");
    });
  });

  describe("使用token认证", () => {
    it("输入错误的token返回401", async () => {
      const { sn, eid } = device;
      const req = {
        vid: "123",
        sn,
        timestampMilli: "123",
        token: "1234",
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");

      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(401);
      expect(res.body.code).toEqual("UNAUTHORIZED");
      expect(res.body.message).toEqual(`Token ${req.token} is invalid`);
    });

    it("输入错误的vid返回404", async () => {
      const { sn, eid } = device;
      const req = {
        vid: faker.database.mongodbObjectId(),
        sn,
        timestampMilli: "123",
        token: userMoked.token,
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");

      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(404);
      expect(res.body.code).toEqual("VIRTUAL_DEVICE_NOT_FOUND");
      expect(res.body.message).toEqual(`Virtual device ${req.vid} not found`);
    });

    it("输入与用户不匹配vid返回404", async () => {
      const { sn, eid } = device;
      const userMocked2 = await mockUser(true);
      const uid = userMocked2.user.id;
      const virtualDevice = await createVirtualDevice({ body: { uid } });
      const vid = virtualDevice.data.id;
      const req = {
        vid,
        sn,
        timestampMilli: "123",
        token: userMoked.token,
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");

      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(401);
      expect(res.body.code).toEqual("USER_NOT_MATCH");
      expect(res.body.message).toEqual(
        `User token not match virtual device ${vid}`,
      );
      await deleteVirtualDevice({
        path: { virtualDeviceId: vid },
      });
    });

    it("认证成功", async () => {
      const vid = virtualDevice.id;
      const { sn, eid } = device;
      const req = {
        vid,
        sn,
        timestampMilli: dayjs().valueOf().toString(),
        token: userMoked.token,
      };
      const projectRes = await getProject({
        path: { projectKeyOrId: settings.aiot.project.key },
      });

      // 创建会话
      const { shortId } = projectRes.data;
      const [spanK, unitK] = splitShortTimeSpan("2y");
      const sessionRes = await createSession({
        body: {
          uid: userMoked.user.id,
          key: eid,
          expireAt: dayjs().add(spanK, unitK).toDate(),
          tokenExpiresIn: "6h",
        },
      });

      // 模拟绑定用户
      await bindDevice({
        path: { virtualDeviceId: vid },
        body: { eid },
      });

      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      expect(res.status).toEqual(200);
      expect(res.body.key).toBeDefined();
      expect(res.body.keyId).toBeDefined();
      expect(res.body.token).toBeDefined();
      expect(res.body.expiryUnixSec).toBeDefined();
      expect(res.body.mqttEndpoint).toEqual(settings.mqtt.url);
      expect(res.body.mqttScope).toEqual(shortId);

      await deleteSession({ path: { sessionId: sessionRes.data.id } });
    });
  });

  describe("使用sn认证", () => {
    it("给过时的时间戳返回400", async () => {
      const { sn, eid } = device;
      const req = {
        sn: sn,
        timestampMilli: dayjs().subtract(10, "minute").valueOf().toString(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");
      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(400);
      expect(res.body.code).toEqual("REQUEST_EXPIRED");
      expect(res.body.message).toEqual("Request expired");
    });

    it("认证成功", async () => {
      const { sn, eid } = device;
      const projectRes = await getProject({
        path: { projectKeyOrId: settings.aiot.project.key },
      });

      // 创建会话
      const { shortId } = projectRes.data;
      const [spanK, unitK] = splitShortTimeSpan("2y");
      const sessionRes = await createSession({
        body: {
          uid: userMoked.user.id,
          key: eid,
          expireAt: dayjs().add(spanK, unitK).toDate(),
          tokenExpiresIn: "6h",
        },
      });

      const req = {
        sn,
        timestampMilli: dayjs().valueOf().toString(),
      };
      const serverSignature = crypto
        .createHmac("sha256", eid)
        .update(JSON.stringify(req))
        .digest("base64");

      const res = await request(app.getHttpServer())
        .post("/setup2")
        .send(req)
        .set("x-body-signature", serverSignature)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      expect(res.status).toEqual(200);
      expect(res.body.key).toBeDefined();
      expect(res.body.keyId).toBeDefined();
      expect(res.body.token).toBeDefined();
      expect(res.body.expiryUnixSec).toBeDefined();
      expect(res.body.mqttEndpoint).toEqual(settings.mqtt.url);
      expect(res.body.mqttScope).toEqual(shortId);

      await deleteSession({ path: { sessionId: sessionRes.data.id } });
    });
  });
});

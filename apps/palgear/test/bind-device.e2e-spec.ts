import fs from "fs";

import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { Namespace, refreshSession } from "@haivivi/auth-sdk-ts-fetch";
import {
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
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AiotClientModule } from "src/aiot-client";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { settings } from "src/config";
import { DeviceAuthModule } from "src/device-auth";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis";

import { generateSn, mockUser, User } from "./factory";

describe("bind-device (e2e)", () => {
  let app: INestApplication;
  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-bind-device-e2e`;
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
  let gearToken;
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
    const virtualDeviceRes = await createVirtualDevice({
      body: { uid: userMoked.user.id },
    });
    virtualDevice = virtualDeviceRes.data;
    const sessionRes = await refreshSession({
      body: {
        key: eid,
      },
    });
    const session = sessionRes.data;
    gearToken = session.token;
  });

  afterEach(async () => {
    await deleteProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gear.id,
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
    app = moduleFixture.createNestApplication();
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

  describe("绑定设备", () => {
    it("成功绑定", async () => {
      const req = {
        vid: virtualDevice.id,
        uat: userMoked.token,
      };
      const res = await request(app.getHttpServer())
        .post("/@bind")
        .send(req)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .set("Authorization", "Bearer " + gearToken);
      expect(res.status).toEqual(204);
    });

    it("无效gear token", async () => {
      const req = {
        vid: virtualDevice.id,
        uat: userMoked.token,
      };
      const res = await request(app.getHttpServer())
        .post("/@bind")
        .send(req)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
      expect(res.status).toEqual(401);
    });

    it("无效user token", async () => {
      const req = {
        vid: virtualDevice.id,
        uat: faker.string.alphanumeric(),
      };
      const res = await request(app.getHttpServer())
        .post("/@bind")
        .send(req)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .set("Authorization", "Bearer " + gearToken);
      expect(res.status).toEqual(401);
    });

    it("虚拟设备不存在", async () => {
      const req = {
        vid: faker.string.alphanumeric(),
        uat: userMoked.token,
      };
      const res = await request(app.getHttpServer())
        .post("/@bind")
        .send(req)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .set("Authorization", "Bearer " + gearToken);
      expect(res.status).toEqual(404);
    });
  });
});

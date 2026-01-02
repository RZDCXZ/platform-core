import fs from "fs";

import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { OnlyToken, restrictToken } from "@haivivi/auth-sdk-ts-fetch";
import {
  createFirmware,
  CreateFirmwareDto,
  createSeries,
  CreateSeriesDto,
  createVirtualDevice,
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
import { FirmwareModule } from "src/firmware";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis";
import { SerialNumber } from "src/utils/serial-number/sn";

import { generateSn, mockUser } from "./factory";

const device1 = {
  eid: faker.string.uuid(),
  sn: generateSn(),
};
const device2 = {
  eid: faker.string.uuid(),
  sn: generateSn(),
};

const mockFirmware = (version): CreateFirmwareDto => ({
  depot: "test",
  version,
  imageMD5: "d41d8cd98f00b204e9800998ecf8427e",
  dataFileMD5: "d41d8cd98f00b204e9800998ecf8427e",
  imageUrl: "http://localhost",
  dataFileUrl: "http://localhost",
});
const mockSeries = (seriesCode: number): CreateSeriesDto => ({
  seriesCode,
  depot: "test",
});

describe("firmware (e2e)", () => {
  let app: INestApplication;
  let deviceToken1: string;
  let deviceToken2: string;
  let userToken: string;
  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-firmware-e2e`;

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
        FirmwareModule,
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

    // --------------- 数据准备工作 ------------------
    // 创建用户
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const key = userMocked.key;
    userToken = userMocked.token;
    // 创建虚拟设备
    const virtualDeviceRes = await createVirtualDevice({
      body: { uid: user.id },
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });
    const virtualDevice = virtualDeviceRes.data;
    // 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    // Device 初始化
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device1.eid,
        sn: device1.sn,
      },
    });
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device2.eid,
        sn: device2.sn,
      },
    });
    const setup1Res = await request(app.getHttpServer())
      .post("/setup")
      .send({
        vid: virtualDevice.id,
        eid: device1.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    deviceToken1 = setup1Res.body.token;
    const setup2Res = await request(app.getHttpServer())
      .post("/setup")
      .send({
        vid: virtualDevice.id,
        eid: device2.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    deviceToken2 = setup2Res.body.token;
    // --------------- 数据准备完毕 ------------------
  });

  afterAll(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  it("Should return 404 when series not found", async () => {
    const res = await request(app.getHttpServer())
      .get(`/firmwares/@latest?sn=${device1.sn}`)
      .set("Authorization", `Bearer ${deviceToken1}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
    expect(res.body.code).toBe("SERIES_NOT_FOUND");
  });

  it("Should return latest version of firmware", async () => {
    // 创建固件
    await createFirmware({
      body: mockFirmware("V1.0.0"),
      headers: { Authorization: `Bearer ${userToken}` },
    });
    await createFirmware({
      body: mockFirmware("V1.0.1"),
      headers: { Authorization: `Bearer ${userToken}` },
    });
    // 创建series
    const body = mockSeries(Number(SerialNumber.decodeSn(device1.sn).model));
    await createSeries({
      body,
      headers: { Authorization: `Bearer ${userToken}` },
    });

    const res = await request(app.getHttpServer())
      .get(`/firmwares/@latest?sn=${device1.sn}`)
      .set("Authorization", `Bearer ${deviceToken1}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(res.body).toBeDefined();
    expect(res.body.version).toBe("V1.0.1");
  });

  it("Should returen latest version of firmware when query miss", async () => {
    const res = await request(app.getHttpServer())
      .get("/firmwares/@latest")
      .set("Authorization", `Bearer ${deviceToken1}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(res.body).toBeDefined();
    expect(res.body.version).toBe("V1.0.1");
  });
});

import fs from "fs";

import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  getProjectGear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { OnlyToken, restrictToken } from "@haivivi/auth-sdk-ts-fetch";
import {
  createVirtualDevice,
  unbindDevice,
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
import { DeviceAuth, DeviceAuthModule } from "src/device-auth";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis";

import { generateSn, mockUser } from "./factory";
import { mockCharacter } from "./factory/character";

describe("device-auth-setup (e2e)", () => {
  let app: INestApplication;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palgear-device-auth-setup-e2e`;

  beforeEach(async () => {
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
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  it("device auth setup", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const key = userMocked.key;
    const token = userMocked.token;

    // 创建角色
    const character = await mockCharacter();

    // 创建虚拟设备
    const virtualDeviceData = {
      name: "virtual-one",
      avatar: "https://avatars.githubusercontent.com/u/96055434",
      uid: user.id,
      characterId: character.id,
    };

    const virtualDeviceRes = await createVirtualDevice({
      body: virtualDeviceData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const virtualDevice: VirtualDevice = virtualDeviceRes.data;
    expect(virtualDevice).toBeDefined();

    // 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();

    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    // 测试设备认证设置
    const deviceAuthRes = await request(app.getHttpServer())
      .post("/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(deviceAuthRes).toBeDefined();
    const deviceAuth: DeviceAuth = deviceAuthRes.body;
    expect(deviceAuth.keyId).toBeDefined();
    expect(deviceAuth.key).toBeDefined();
    expect(deviceAuth.token).toBeDefined();

    // 获取当前绑定用户信息
    const infoRes = await request(app.getHttpServer())
      .get("/info")
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Accept", "application/json")
      .expect(200);
    expect(infoRes.body.nickname).toBe("virtual-one");
    expect(typeof infoRes.body.avatar).toBe("string");
    expect(infoRes.body.username).toBe(user.username);

    // 校验 Device 的绑定情况
    const deviceAfterBindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceAfterBind = deviceAfterBindResp.data;
    expect(deviceAfterBind.eid).toBe(device.eid);
    expect(deviceAfterBind.bindTo).toBe(user.id);

    // 测试刷新token
    const refreshRes = await request(app.getHttpServer())
      .post("/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const refreshResult: DeviceAuth = refreshRes.body;
    expect(refreshResult.token).toBeDefined();

    // 测试ping接口 - 基础验证
    const pingRes = await request(app.getHttpServer()).get("/ping").expect(200);
    expect(pingRes.body.recv_at).toBeDefined();
    expect(pingRes.body.send_at).toBeDefined();
    expect(pingRes.body.utc_offset_sec).toBeDefined();
    expect(typeof pingRes.body.utc_offset_sec).toBe("number");

    // 测试ping接口 - 美国 IP (Google DNS)
    const pingUsRes = await request(app.getHttpServer())
      .get("/ping")
      .set("x-client-ip", "8.8.8.8")
      .expect(200);
    // America/Chicago, UTC-6 = -21600 秒
    expect(pingUsRes.body.utc_offset_sec).toBe(-21600);

    // 测试ping接口 - 中国 IP (阿里 DNS)
    const pingCnRes = await request(app.getHttpServer())
      .get("/ping")
      .set("x-client-ip", "223.5.5.5")
      .expect(200);
    // Asia/Shanghai, UTC+8 = 28800 秒
    expect(pingCnRes.body.utc_offset_sec).toBe(28800);

    // 解绑
    await unbindDevice({
      path: { virtualDeviceId: virtualDevice.id },
    });

    // 确认解绑后 /info 应该失败
    const infoResUnbind = await request(app.getHttpServer())
      .get("/info")
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Accept", "application/json")
      .expect(403);
    const expectedInfoResponse = {
      code: "VIRTUAL_DEVICE_NOT_BIND",
      message: "Cannot get info: no virtual device is bound.",
      details: [
        {
          field: "gearId",
          message: "No virtual device is bound to get info.",
        },
      ],
    };
    expect(infoResUnbind.body).toEqual(expectedInfoResponse);

    const deviceAfterUnbindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceAfterUnbind = deviceAfterUnbindResp.data;
    expect(deviceAfterUnbind.eid).toBe(device.eid);
    expect(deviceAfterUnbind.bindTo).toBe(null);

    // 清理
    try {
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: deviceAfterBind.id as string,
        },
      });
    } catch (error) {
      console.error(error);
    }
  });

  it("device auth refresh token with unbound device", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const key = userMocked.key;

    // 创建角色
    const character = await mockCharacter();

    // 创建虚拟设备
    const virtualDeviceData = {
      name: "virtual-one",
      avatar: "https://avatars.githubusercontent.com/u/96055434",
      uid: user.id,
      characterId: character.id,
    };

    const virtualDeviceRes = await createVirtualDevice({
      body: virtualDeviceData,
    });
    const virtualDevice: VirtualDevice = virtualDeviceRes.data;

    // 申请临时token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;

    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };

    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    // 绑定设备
    const deviceAuthRes = await request(app.getHttpServer())
      .post("/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const deviceAuth: DeviceAuth = deviceAuthRes.body;

    const deviceAfterBindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceAfterBind = deviceAfterBindResp.data;

    // 解绑
    await unbindDevice({
      path: { virtualDeviceId: virtualDevice.id },
    });

    // 校验解绑状态刷新token应该失败
    const refreshResUnbind = await request(app.getHttpServer())
      .post("/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    // 确认响应体与预期一致
    const expectedResponse = {
      code: "VIRTUAL_DEVICE_NOT_BIND",
      message: "Cannot refresh token: no virtual device is bound.",
      details: [
        {
          field: "key",
          message: "No virtual device is bound to refresh the token.",
        },
      ],
    };
    expect(refreshResUnbind.body).toEqual(expectedResponse);

    // 确认解绑后 /info 应该失败
    const infoResUnbind = await request(app.getHttpServer())
      .get("/info")
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Accept", "application/json")
      .expect(403);
    const expectedInfoResponse = {
      code: "VIRTUAL_DEVICE_NOT_BIND",
      message: "Cannot get info: no virtual device is bound.",
      details: [
        {
          field: "gearId",
          message: "No virtual device is bound to get info.",
        },
      ],
    };
    expect(infoResUnbind.body).toEqual(expectedInfoResponse);

    // 清理
    try {
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: deviceAfterBind.id as string,
        },
      });
    } catch (error) {
      console.error(error);
    }
  });
});

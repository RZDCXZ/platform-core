import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule } from "src/virtual-device";

import { mockUser } from "./factory/user";

describe("virtual device (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-virtual-device-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        VirtualDeviceModule,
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
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    const otherUserMocked = await mockUser(true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("virtual device", async () => {
    // 创建虚拟设备
    const createResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice = createResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.uid).toBe(user.id);
    expect(virtualDevice.digitalId).toBeDefined();

    // 获取虚拟设备列表
    const listResp = await request(app.getHttpServer())
      .get("/virtual-devices")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const list = listResp.body;
    expect(list).toBeDefined();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(virtualDevice.id);

    // 获取虚拟设备详情(owner)
    const vdResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const vdFounded = vdResp.body;
    expect(vdFounded).toBeDefined();
    expect(vdFounded.id).toBe(virtualDevice.id);

    // 获取虚拟设备详情(其他人)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    // 更新虚拟设备
    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: faker.person.firstName(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: faker.person.firstName(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    // 删除虚拟设备
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);
  });
});

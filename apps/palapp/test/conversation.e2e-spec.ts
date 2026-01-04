import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createDeviceLog,
  createVirtualDevice,
  deleteConversation,
  deleteVirtualDevice,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";
import {
  PalAppConversation,
  PalAppVirtualDevice,
  VirtualDeviceModule,
} from "src/virtual-device";

import { mockUser } from "./factory/user";

export const DeviceLogSourceEnum: { [K in DeviceLogSource]: K } = {
  USER: "USER",
  AIOT: "AIOT",
  SYSTEM: "SYSTEM",
};

export const DeviceLogTypeEnum: { [K in DeviceLogType]: K } = {
  VD_BINDING_CHANGED: "VD_BINDING_CHANGED",
  VD_UPDATED: "VD_UPDATED",
  VD_INVITATION: "VD_INVITATION",
  VD_CREATED: "VD_CREATED",
  VD_DELETED: "VD_DELETED",
  VD_REPORT_CREATED: "VD_REPORT_CREATED",
  VD_MIT_UPDATED: "VD_MIT_UPDATED",
  VD_JT_UPDATED: "VD_JT_UPDATED",
  VD_EPITHET_UPDATED: "VD_EPITHET_UPDATED",
  VD_ACHIEVEMENT_UPDATED: "VD_ACHIEVEMENT_UPDATED",
  AIOT_INPUT_MESSAGE: "AIOT_INPUT_MESSAGE",
  AITO_OUTPUT_MESSAGE: "AITO_OUTPUT_MESSAGE",
  AITO_INPUT_COMMAND: "AITO_INPUT_COMMAND",
  AITO_OUTPUT_COMMAND: "AITO_OUTPUT_COMMAND",
  USER_POINT_ADDED: "USER_POINT_ADDED",
  USER_POINT_SUBTRACTED: "USER_POINT_SUBTRACTED",
  UFT_OWNERSHIP_CHANED: "UFT_OWNERSHIP_CHANED",
  VD_CHANGE_CHAT_MODE: "VD_CHANGE_CHAT_MODE",
};

describe("Conversation (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let conversation: PalAppConversation;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-conversation-e2e`;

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

    const virtualDeviceResp = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = PalAppVirtualDevice.transToInstance(virtualDeviceResp.data);

    const virtualDeviceResp1 = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice1 = PalAppVirtualDevice.transToInstance(
      virtualDeviceResp1.data,
    );

    const conversationResp = await createDeviceLog({
      body: {
        source: DeviceLogSourceEnum.AIOT,
        type: DeviceLogTypeEnum.AIOT_INPUT_MESSAGE,
        userId: user.id,
        userIds: [user.id],
        virtualDeviceIds: [virtualDevice.id],
      },
    });
    conversation = PalAppConversation.transToInstance(conversationResp.data);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
      await deleteVirtualDevice({
        path: {
          virtualDeviceId: virtualDevice.id,
        },
      });
      await deleteVirtualDevice({
        path: {
          virtualDeviceId: virtualDevice1.id,
        },
      });
      await deleteConversation({ path: { conversationId: conversation.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("List conversations", async () => {
    // 获取对话列表(无数据)
    const listConversationResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/conversations`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const conversationList = listConversationResp.body;
    expect(conversationList).toBeDefined();
    expect(conversationList).toHaveLength(0);

    // 获取对话列表
    const listConversationResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/conversations`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const conversationList1 = listConversationResp1.body;
    expect(conversationList1).toBeDefined();
    expect(conversationList1).toHaveLength(1);

    // 获取对话列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/conversations`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });

  it("Get conversation", async () => {
    // 获取对话(成功)
    const conversationResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/conversations/${conversation.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const conversationFounded = conversationResp.body;
    expect(conversationFounded).toBeDefined();
    expect(conversationFounded.id).toBe(conversation.id);

    // 获取对话(虚拟设备不匹配)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice1.id}/conversations/${conversation.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 获取对话(无权限)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/conversations/${conversation.id}`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
  });
});

import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  DeviceLogSource,
  DeviceLogType,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppUser } from 'src/user/entities/user.entity';
import { PalAppConversation, PalAppVirtualDevice } from 'src/virtual-device';

import { mockUser } from './factory/user';

describe('Conversation (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let virtualDevice: PalAppVirtualDevice;
  let virtualDevice1: PalAppVirtualDevice;
  let conversation: PalAppConversation;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/conversation-e2e';

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    authClient = moduleFixture.get('AUTH_CLIENT');
    palClient = moduleFixture.get('PAL_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    const otherUserMocked = await mockUser(authClient, true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;

    const virtualDeviceResp = await palClient.createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = PalAppVirtualDevice.transToInstance(virtualDeviceResp.data);

    const virtualDeviceResp1 = await palClient.createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice1 = PalAppVirtualDevice.transToInstance(
      virtualDeviceResp1.data,
    );

    const conversationResp = await palClient.createDeviceLog({
      body: {
        source: DeviceLogSource.AIOT,
        type: DeviceLogType.AIOT_INPUT_MESSAGE,
        userId: user.id,
        virtualDeviceIds: [virtualDevice.id],
      },
    });
    conversation = PalAppConversation.transToInstance(conversationResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: otherUser.id });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice.id,
      });
      await palClient.deleteVirtualDevice({
        virtualDeviceId: virtualDevice1.id,
      });
      await palClient.deleteConversation({ conversationId: conversation.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List conversations`, async () => {
    // 获取对话列表(无数据)
    const listConversationResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice1.id}/conversations`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const conversationList = listConversationResp.body;
    expect(conversationList).toBeDefined();
    expect(conversationList).toHaveLength(0);

    // 获取对话列表
    const listConversationResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/conversations`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const conversationList1 = listConversationResp1.body;
    expect(conversationList1).toBeDefined();
    expect(conversationList1).toHaveLength(1);

    // 获取对话列表失败（无权限）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/conversations`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });

  it(`Get conversation`, async () => {
    // 获取对话(成功)
    const conversationResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/conversations/${conversation.id}`,
      )
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const conversationFounded = conversationResp.body;
    expect(conversationFounded).toBeDefined();
    expect(conversationFounded.id).toBe(conversation.id);

    // 获取对话(虚拟设备不匹配)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice1.id}/conversations/${conversation.id}`,
      )
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(404);

    // 获取对话(无权限)
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/conversations/${conversation.id}`,
      )
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);
  });
});

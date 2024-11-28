import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('virtual device (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/virtual-device-e2e';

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

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    const otherUserMocked = await mockUser(authClient, true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await authClient.deleteUser({ userId: otherUser.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`virtual device`, async () => {
    // 创建虚拟设备
    const createResp = await request(app.getHttpServer())
      .post(`/virtual-devices`)
      .send({
        uid: user.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);
    const virtualDevice = createResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.uid).toBe(user.id);

    // 获取虚拟设备列表
    const listResp = await request(app.getHttpServer())
      .get(`/virtual-devices`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const list = listResp.body;
    expect(list).toBeDefined();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(virtualDevice.id);

    // 获取虚拟设备详情(owner)
    const vdResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const vdFounded = vdResp.body;
    expect(vdFounded).toBeDefined();
    expect(vdFounded.id).toBe(virtualDevice.id);

    // 获取虚拟设备详情(其他人)
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);

    // 更新虚拟设备
    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: faker.person.firstName(),
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: faker.person.firstName(),
      })
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);

    // 删除虚拟设备
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(204);
  });
});

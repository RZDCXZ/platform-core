import { faker } from '@faker-js/faker';
import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Types } from 'mongoose';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { Gender } from 'src/common/person';
import { ConversationType } from 'src/conversation/dto/create-conversation.dto';
import { AiotMessageEmotion } from 'src/device-log/entities/payload-aiot-input-message.entity';
import { PalUser } from 'src/user/entities/user.entity';
import { VirtualDevice, VirtualDeviceService } from 'src/virtual-device';

import { mockUser } from './factory/user';

describe('conversation (e2e)', () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let user: PalUser;
  let token: string;
  let virtualDevice: VirtualDevice;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = `${settings.mongo.test}/conversation-e2e`;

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
    await app.init();

    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: 'character name',
      avatar: 'character avatar',
      gender: Gender.FEMALE,
      story: 'character story',
    });
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  // 创建对话日志
  it(`create message log`, async () => {
    await request(app.getHttpServer())
      .post(`/conversations`)
      .send({
        type: ConversationType.AIOT_INPUT_MESSAGE,
        userId: user.id,
        payload: JSON.stringify({
          messageId: faker.string.uuid(),
          text: faker.lorem.sentence(),
          emotion: AiotMessageEmotion.ANGRY,
          deviceVersion: '1',
          agentVersion: '1',
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: virtualDevice.id,
          durationMilliSec: 10000,
        }),
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    const vdUpdated = await virtualDeviceService.get(virtualDevice.id);
    expect(vdUpdated.chatMilliSec).toBe(10000);
    expect(vdUpdated.chatCount).toBe(1);

    await request(app.getHttpServer())
      .post(`/conversations`)
      .send({
        type: ConversationType.AITO_OUTPUT_MESSAGE,
        userId: user.id,
        payload: JSON.stringify({
          messageId: faker.string.uuid(),
          text: faker.lorem.sentence(),
          emotion: AiotMessageEmotion.ANGRY,
          deviceVersion: '1',
          agentVersion: '1',
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: virtualDevice.id,
          durationMilliSec: 2567,
        }),
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);

    const vdUpdated1 = await virtualDeviceService.get(virtualDevice.id);
    expect(vdUpdated1.chatMilliSec).toBe(12567);
    expect(vdUpdated1.chatCount).toBe(2);
  });
});

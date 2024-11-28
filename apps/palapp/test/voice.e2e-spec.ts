import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  CoreAPIClient as PalCoreAPIClient,
  TtsModel,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppUser } from 'src/user/entities/user.entity';
import { PalAppVoice } from 'src/voice';

import { mockUser } from './factory/user';

describe('Voice (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let ttsModel: TtsModel;
  let voice: PalAppVoice;
  let token: string;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/voice-e2e';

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

    const ttsModelResp = await palClient.createTtsModel({
      body: {
        name: faker.person.fullName(),
        vendor: faker.person.fullName(),
        driver: faker.person.fullName(),
        parameter: JSON.stringify({}),
        secrets: '',
      },
    });
    ttsModel = ttsModelResp.data;

    const voiceResp = await palClient.createVoice({
      body: {
        name: faker.person.fullName(),
        ttsModelId: ttsModel.id,
        avatar: faker.image.avatar(),
        voicer: faker.person.fullName(),
        parameter: '{}',
        showcase: faker.string.sample(),
      },
    });
    voice = PalAppVoice.transToInstance(voiceResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await palClient.deleteTtsModel({ ttsModelId: ttsModel.id });
      await palClient.deleteVoice({ voiceId: voice.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List voices`, async () => {
    // 获取声音列表
    const listVoiceResp = await request(app.getHttpServer())
      .get(`/voices`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const voiceList1 = listVoiceResp.body;
    expect(voiceList1).toBeDefined();
    expect(voiceList1.length).toBeGreaterThanOrEqual(1);
  });

  it(`Get voice`, async () => {
    // 获取声音(成功)
    const voiceResp = await request(app.getHttpServer())
      .get(`/voices/${voice.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const voiceFounded = voiceResp.body;
    expect(voiceFounded).toBeDefined();
    expect(JSON.stringify(voiceFounded)).toMatch(JSON.stringify(voice));
  });
});

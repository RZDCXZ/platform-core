import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import { CoreAPIClient as PalCoreAPIClient } from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppPresetPrompt } from 'src/preset-prompt';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('Preset prompt (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let presetPrompt: PalAppPresetPrompt;
  let token: string;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/preset-prompt-e2e';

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

    const presetPromptResp = await palClient.createPresetPrompt({
      body: {
        title: faker.person.fullName(),
        prompt: faker.lorem.sentence(),
      },
    });
    presetPrompt = PalAppPresetPrompt.transToInstance(presetPromptResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await palClient.deletePresetPrompt({ presetPromptId: presetPrompt.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List preset prompts`, async () => {
    // 获取声音预设提示词列表
    const listPresetPromptResp = await request(app.getHttpServer())
      .get(`/preset-prompts`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const presetPromptList1 = listPresetPromptResp.body;
    expect(presetPromptList1).toBeDefined();
    expect(presetPromptList1.length).toBeGreaterThanOrEqual(1);
  });

  it(`Get preset prompt`, async () => {
    // 获取声音预设提示词(成功)
    const presetPromptResp = await request(app.getHttpServer())
      .get(`/preset-prompts/${presetPrompt.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const presetPromptFounded = presetPromptResp.body;
    expect(presetPromptFounded).toBeDefined();
    expect(JSON.stringify(presetPromptFounded)).toMatch(
      JSON.stringify(presetPrompt),
    );
  });
});

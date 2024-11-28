import { faker } from '@faker-js/faker';
import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import {
  CharacterType,
  Gender,
  CoreAPIClient as PalCoreAPIClient,
  Tag,
  TtsModel,
  TunedLLM,
  Voice,
} from '@haivivi/pal-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { AuthClientService } from 'src/auth-client/auth-client.service';
import { PalAppCharacter } from 'src/character';
import { PalAppUser } from 'src/user/entities/user.entity';

import { mockUser } from './factory/user';

describe('Character (e2e)', () => {
  let app: INestApplication;
  let authClient: AuthCoreAPIClient;
  let palClient: PalCoreAPIClient;
  let user: PalAppUser;
  let ttsModel: TtsModel;
  let tunedLLM: TunedLLM;
  let tag: Tag;
  let voice: Voice;
  let character: PalAppCharacter;
  let token: string;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/character-e2e';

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
    voice = voiceResp.data;

    const tunedLLMResp = await palClient.createTunedLLM({
      body: {
        name: faker.person.fullName(),
        llm: faker.person.fullName(),
        driver: faker.person.fullName(),
        parameter: JSON.stringify({}),
        secrets: '',
      },
    });
    tunedLLM = tunedLLMResp.data;

    const tagResp = await palClient.createTag({
      body: {
        name: faker.person.fullName(),
        color: faker.internet.color(),
      },
    });
    tag = tagResp.data;

    const characterResp = await palClient.createCharacter({
      body: {
        displayOrder: 101,
        type: CharacterType.IP,
        age: 10,
        animator: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        avatar: faker.image.avatar(),
        bgColor: '#FFFFE0',
        designer: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        gender: Gender.MALE,
        intro: faker.person.fullName(),
        name: faker.person.fullName(),
        parameter: '',
        portraitPhotoUrl: faker.image.url(),
        prompt: faker.lorem.sentence(),
        story: faker.lorem.sentence(),
        tagIds: [tag.id],
        tunedLLMId: tunedLLM.id,
        voiceId: voice.id,
      },
    });
    character = PalAppCharacter.transToInstance(characterResp.data);
  });

  afterEach(async () => {
    try {
      await authClient.deleteUser({ userId: user.id });
      await palClient.deleteTtsModel({ ttsModelId: ttsModel.id });
      await palClient.deleteTunedLLM({ tunedLLMId: tunedLLM.id });
      await palClient.deleteTag({ tagId: tag.id });
      await palClient.deleteVoice({ voiceId: voice.id });
      await palClient.deleteCharacter({ characterId: character.id });
    } catch (error) {
      console.error(error);
    }

    await app.close();
    await mongod.stop();
  });

  it(`List characters`, async () => {
    // 获取声音列表
    const listCharacterResp = await request(app.getHttpServer())
      .get(`/characters`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const characterList1 = listCharacterResp.body;
    expect(characterList1).toBeDefined();
    expect(characterList1.length).toBeGreaterThanOrEqual(1);
  });

  it(`Get character`, async () => {
    // 获取声音(成功)
    const characterResp = await request(app.getHttpServer())
      .get(`/characters/${character.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const characterFounded = characterResp.body;
    expect(characterFounded).toBeDefined();
    expect(JSON.stringify(characterFounded)).toMatch(JSON.stringify(character));
  });
});

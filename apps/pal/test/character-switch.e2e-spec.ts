import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { omit } from 'lodash';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
// eslint-disable-next-line @typescript-eslint/no-unused-vars, unused-imports/no-unused-imports
import { Character, CharacterService, CharacterType } from 'src/character';
import { Gender } from 'src/common/person';
import { TtsModel, TtsModelService } from 'src/tts-model';
import { TunedLLM, TunedLLMService } from 'src/tuned-llm';
import { PalUser } from 'src/user/entities/user.entity';
import { VirtualDeviceService } from 'src/virtual-device';
import { Voice, VoiceService } from 'src/voice';

import { mockUser } from './factory/user';

describe('character-switch (e2e)', () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let virtualDeviceService: VirtualDeviceService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let tunedLLMService: TunedLLMService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;
  let tunedLLM: TunedLLM;
  let character: Character;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = `${settings.mongo.test}/character-switch-e2e`;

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

    characterService = moduleFixture.get<CharacterService>(CharacterService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    ttsModel = await ttsModelService.create({
      driver: 'xxx',
      name: 'xxx',
      parameter: 'xxx',
      secrets: 'xxx',
      vendor: 'xxx',
    });
    voice = await voiceService.create({
      name: 'Test voice name',
      voicer: 'Test voicer',
      ttsModelId: ttsModel.id,
      parameter: 'Test voice parameter',
      showcase: 'Test voice showcase',
    });
    tunedLLM = await tunedLLMService.create({
      driver: 'xxx',
      llm: 'sss',
      name: 'xxx',
      parameter: 'xxx',
      secrets: 'xxx',
    });
    character = await characterService.create({
      avatar: 'xxx',
      designer: { name: 'xxx' },
      animator: { name: 'xxx' },
      bgColor: 'xxx',
      portraitPhotoUrl: 'xxx',
      story: 'xxx',
      gender: Gender.FEMALE,
      intro: 'xxx',
      name: 'xxx',
      prompt: 'aaaaaaaaaaaa',
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      series: [123],
    });
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  // 切换角色
  it(`Switch character`, async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: 'character name',
      avatar: 'character avatar',
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: 'character story',
      child: {
        name: 'Kid name',
        calcAge: 3,
        birthday: dayjs('2020-03-12').toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: 'Relationship with kids',
      },
    });
    const switchCharacterResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        characterId: character.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
    expect(switchCharacterResp.statusCode).toBe(200);
    const vdUpdated = switchCharacterResp.body;
    expect(vdUpdated).toBeDefined();
    expect(
      JSON.stringify(omit(vdUpdated, ['updateAt', 'characterId'])),
    ).toStrictEqual(
      JSON.stringify(omit(virtualDevice.toJSON(), ['updateAt', 'characterId'])),
    );

    const characterUpdated = await request(app.getHttpServer())
      .get(`/characters/${character.id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
    expect(characterUpdated.statusCode).toBe(200);
    const characterUpdatedBody = characterUpdated.body;
    expect(characterUpdatedBody).toBeDefined();
    expect(characterUpdatedBody.deviceNum).toBe(1);
  });
});

import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { Gender } from 'src/common/person';
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from 'src/device-log';
import { delay } from 'src/lib/lang/time';
import { CreateReportDto } from 'src/report/dto/create-report.dto';
import { TtsModel, TtsModelService } from 'src/tts-model';
import { PalUser } from 'src/user/entities/user.entity';
import { VirtualDeviceService } from 'src/virtual-device';
import { Voice, VoiceService } from 'src/voice';

import { mockUser } from './factory/user';

describe('create-report (e2e)', () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = `${settings.mongo.test}/report-create-e2e`;

  beforeAll(async () => {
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
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);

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
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  // 创建报告
  it(`update values on which the MI theory depends`, async () => {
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

    const mockReport: CreateReportDto = {
      title: 'report title',
      virtualDeviceId: virtualDevice.id,
      startAt: dayjs().subtract(1, 'week').toDate(),
      endAt: dayjs().toDate(),
      uid: user.id,
      summary: [
        {
          title: 'title_1',
          content: 'content_1',
          color: '#ffffff',
          score: '1.2',
        },
      ],
      dailyDuration: [
        {
          date: dayjs().startOf('week').toDate(),
          minutes: 100,
        },
        {
          date: dayjs().startOf('week').add(1, 'd').toDate(),
          minutes: 200,
        },
        {
          date: dayjs().startOf('week').add(2, 'd').toDate(),
          minutes: 300,
        },
        {
          date: dayjs().startOf('week').add(3, 'd').toDate(),
          minutes: 400,
        },
        {
          date: dayjs().startOf('week').add(4, 'd').toDate(),
          minutes: 500,
        },
        {
          date: dayjs().startOf('week').add(5, 'd').toDate(),
          minutes: 600,
        },
        {
          date: dayjs().startOf('week').add(6, 'd').toDate(),
          minutes: 700,
        },
      ],
      emotionStat: [
        {
          title: 'angry',
          content: '',
          percent: 10,
          color: '#ffffff',
        },
        {
          title: 'disgust',
          content: '',
          percent: 20,
          color: '#ffffff',
        },
        {
          title: 'fear',
          content: '',
          percent: 30,
          color: '#ffffff',
        },
      ],
      hightlightWord: [
        {
          word: 'football',
          unicodeIcon: '⚽️',
          iconUrl: '',
          color: '#fffff',
          score: '1.475',
        },
      ],
    };

    const createResp = await request(app.getHttpServer())
      .post(`/reports`)
      .send(mockReport)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);
    const report = createResp.body;
    expect(report).toBeDefined();
    await delay(1000);
    // 校验Log
    const logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_REPORT_CREATED],
      userId: user.id,
      _sort: 'createAt',
    });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
      }),
    );
  });
});

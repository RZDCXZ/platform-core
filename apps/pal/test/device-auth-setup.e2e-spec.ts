import { faker } from '@faker-js/faker';
import { CoreAPIClient as AiotCoreAPIClient } from '@haivivi/aiot-sdk-ts';
import {
  CoreAPIClient as AuthCoreAPIClient,
  OnlyToken,
} from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { toPlainObject } from 'lodash';
import { ObjectId } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { CharacterService, CharacterType } from 'src/character';
import { Gender } from 'src/common/person';
import { settings } from 'src/config';
import { DeviceService, PalDeviceStatus } from 'src/device';
import { DeviceAuth } from 'src/device-auth';
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from 'src/device-log';
import { delay } from 'src/lib/lang/time';
import { TtsModelService } from 'src/tts-model';
import { TunedLLMService } from 'src/tuned-llm';
import { UserService } from 'src/user';
import { VirtualDevice, VirtualDeviceService } from 'src/virtual-device';
import { VoiceService } from 'src/voice';

import { generateSn, mockUser } from './factory';

describe('device-auth-setup (e2e)', () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let deviceService: DeviceService;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let tunedLLMService: TunedLLMService;
  let voiceService: VoiceService;
  let userService: UserService;
  let authClient: AuthCoreAPIClient;
  let aiotClient: AiotCoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = `${settings.mongo.test}/device-auth-setup-e2e`;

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
    deviceService = moduleFixture.get<DeviceService>(DeviceService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    userService = moduleFixture.get<UserService>(UserService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    aiotClient = moduleFixture.get('AIOT_CLIENT');
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  it(`device auth`, async () => {
    const userMocked = await mockUser(authClient, true);
    const user = userMocked.user;
    const token = userMocked.token;
    const key = userMocked.key;
    const ttsModel = await ttsModelService.create({
      driver: 'xxx',
      name: 'xxx',
      parameter: 'xxx',
      secrets: 'xxx',
      vendor: 'xxx',
    });
    const voice = await voiceService.create({
      name: 'xxx',
      ttsModelId: ttsModel.id,
      parameter: 'xxx',
      showcase: 'Test voice showcase',
      voicer: 'Test voicer',
    });
    const tunedLLM = await tunedLLMService.create({
      driver: 'xxx',
      llm: 'sss',
      name: 'xxx',
      parameter: 'xxx',
      secrets: 'xxx',
    });
    const character = await characterService.create({
      avatar: 'xxx',
      designer: { name: 'xxx' },
      animator: { name: 'xxx' },
      gender: Gender.FEMALE,
      intro: 'xxx',
      name: 'xxx',
      prompt: 'prompt',
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: '#ffffff',
      portraitPhotoUrl: 'https://xx.xx.xx',
      story: 'xxx',
    });

    //App 创建虚拟设备
    const virtualDeviceResp = await request(app.getHttpServer())
      .post('/virtual-devices')
      .send({
        name: 'virtual-one',
        avatar: 'https://avatars.githubusercontent.com/u/96055434',
        uid: user.id,
        characterId: character.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(201);
    const virtualDevice: VirtualDevice = virtualDeviceResp.body;
    expect(virtualDevice).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes = await authClient.restrictToken({
      body: {
        key,
        expiresIn: '5m',
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();
    // Device 初始化
    const device = await deviceService.create({
      eid: faker.string.uuid(),
      name: 'xxxx',
      sku: faker.string.uuid(),
      sn: generateSn(),
      mfrId: new ObjectId().toString(),
      sellerId: new ObjectId().toString(),
      seriesId: new ObjectId().toString(),
      status: PalDeviceStatus.WAITING,
    });
    await aiotClient.createProjectGear({
      projectKeyOrId: settings.aiot.project.key,
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    const deviceAuthRes = await request(app.getHttpServer())
      .post('/device-auth/setup')
      .send({ vid: virtualDevice.id, eid: device.eid })
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    expect(deviceAuthRes).toBeDefined();
    const deviceAuth: DeviceAuth = deviceAuthRes.body;

    // 校验 Device 的绑定情况
    const deviceAfterBindResp = await aiotClient.getProjectGearByEid({
      projectKeyOrId: settings.aiot.project.key,
      body: { eid: device.eid },
    });
    const deviceAfterBind = deviceAfterBindResp.data;
    expect(deviceAfterBind.eid).toBe(device.eid);
    expect(deviceAfterBind.bindTo).toBe(user.id);

    const virtualDeviceAfterBind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceAfterBind.gearId).toBe(deviceAfterBind.id);
    expect(virtualDeviceAfterBind.deviceSn).toBe(device.sn);
    await delay(1000);
    // 校验初次绑定Log
    let logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: 'createAt',
    });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [deviceAfterBind.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        prevGearId: null,
        afterGearId: deviceAfterBind.id,
      }),
    );

    // 刷新token
    const refreshRes = await request(app.getHttpServer())
      .post('/device-auth/refresh-token')
      .send({ key: deviceAuth.key })
      .set('Authorization', `Bearer ${deviceAuth.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);
    const refreshResult: DeviceAuth = refreshRes.body;
    expect(refreshResult.token).toBeDefined();

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(204);

    const deviceAfterUnbindResp = await aiotClient.getProjectGearByEid({
      projectKeyOrId: settings.aiot.project.key,
      body: { eid: device.eid },
    });
    const deviceAfterUnbind = deviceAfterUnbindResp.data;
    expect(deviceAfterUnbind.eid).toBe(device.eid);
    expect(deviceAfterUnbind.bindTo).toBe(null);

    const virtualDeviceUnbind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceUnbind).toBeDefined();
    expect(virtualDeviceUnbind).toMatchObject({
      gearId: null,
      deviceSn: null,
    });
    await delay(1000);
    // 校验解绑Log
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [deviceAfterUnbind.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        prevGearId: deviceAfterUnbind.id,
        afterGearId: null,
      }),
    );

    // 重新绑定
    await request(app.getHttpServer())
      .post('/device-auth/setup')
      .send({ vid: virtualDevice.id, eid: device.eid })
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    // 校验 Device 的绑定情况
    const deviceRebindResp = await aiotClient.getProjectGearByEid({
      projectKeyOrId: settings.aiot.project.key,
      body: { eid: device.eid },
    });
    const deviceRebind = deviceRebindResp.data;
    expect(deviceRebind.eid).toBe(device.eid);
    expect(deviceRebind.bindTo).toBe(user.id);

    const virtualDeviceRebind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceRebind.gearId).toBe(deviceRebind.id);
    expect(virtualDeviceRebind.deviceSn).toBe(device.sn);
    await delay(1000);
    // 校验重新绑定Log
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: 'createAt',
    });
    expect(logs).toHaveLength(3);
    expect(logs[2]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [deviceRebind.id],
    });
    expect(logs[2].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        prevGearId: null,
        afterGearId: deviceRebind.id,
      }),
    );

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(204);

    // 使用 vd 中的方法进行绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    // 校验 Device 的绑定情况
    const deviceBindForThirdResp = await aiotClient.getProjectGearByEid({
      projectKeyOrId: settings.aiot.project.key,
      body: { eid: device.eid },
    });
    const deviceBindForThird = deviceBindForThirdResp.data;
    expect(deviceBindForThird.eid).toBe(device.eid);
    expect(deviceBindForThird.bindTo).toBe(user.id);

    const virtualDeviceBindForThird = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceBindForThird.gearId).toBe(deviceRebind.id);
    expect(virtualDeviceBindForThird.deviceSn).toBe(device.sn);

    try {
      if (user) await userService.delete(user.id);
      await deviceService.delete(device.id);
      await aiotClient.deleteProjectGear({
        projectKeyOrId: settings.aiot.project.key,
        gearId: deviceRebind.id,
      });
    } catch (error) {
      console.error(error);
    }
  });
});

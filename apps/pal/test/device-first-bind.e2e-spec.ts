import { faker } from '@faker-js/faker';
import { CoreAPIClient as AiotCoreAPIClient } from '@haivivi/aiot-sdk-ts';
import {
  CoreAPIClient as AuthCoreAPIClient,
  OnlyToken,
} from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { CharacterService, CharacterType } from 'src/character';
import { Gender } from 'src/common/person';
import { settings } from 'src/config';
import { DeviceService, PalDeviceStatus } from 'src/device';
import { delay } from 'src/lib/lang/time';
import { OrderService } from 'src/order';
import { PaymentService } from 'src/payment';
import { PlanChannel, PlanPeriod, PlanService, PlanType } from 'src/plan';
import { TtsModelService } from 'src/tts-model';
import { TunedLLMService } from 'src/tuned-llm';
import { VirtualDevice, VirtualDeviceService } from 'src/virtual-device';
import { VoiceService } from 'src/voice';

import { generateSn, mockUser } from './factory';

describe('device-first-bind (e2e)', () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let deviceService: DeviceService;
  let virtualDeviceService: VirtualDeviceService;
  let ttsModelService: TtsModelService;
  let tunedLLMService: TunedLLMService;
  let voiceService: VoiceService;
  let planService: PlanService;
  let orderService: OrderService;
  let paymentService: PaymentService;
  let authClient: AuthCoreAPIClient;
  let aiotClient: AiotCoreAPIClient;
  let mongod: MongoMemoryServer;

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

    characterService = moduleFixture.get<CharacterService>(CharacterService);
    deviceService = moduleFixture.get<DeviceService>(DeviceService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    planService = moduleFixture.get<PlanService>(PlanService);
    orderService = moduleFixture.get<OrderService>(OrderService);
    paymentService = moduleFixture.get<PaymentService>(PaymentService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    aiotClient = moduleFixture.get('AIOT_CLIENT');
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  it('bind device', async () => {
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
    const plan = await planService.create({
      name: 'test plan name',
      channelItems: [{ channel: PlanChannel.DEVICE_FIRST_BIND, config: 'sss' }],
      type: PlanType.ONE_TIME,
      period: PlanPeriod.MONTH,
      originalPrice: '20',
      discountPrice: '18.9',
      firsttimePrice: '10.9',
      enableFirsttimePrice: true,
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

    // 首次绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    const virtualDeviceFirstBind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceFirstBind.gearId).toBeDefined();
    expect(virtualDeviceFirstBind.deviceSn).toBe(device.sn);

    const externalId = `${PlanChannel.DEVICE_FIRST_BIND}/${device.sn}`;

    // 查看order
    let orders = await orderService.list({
      externalId,
    });

    expect(orders.length).toBe(1);
    expect(orders[0].channel).toBe(PlanChannel.DEVICE_FIRST_BIND);
    expect(orders[0].planId).toBe(plan.id);
    await delay(1000);
    // 查看payment
    let payments = await paymentService.list({
      orderId: orders[0].id,
    });

    expect(payments.length).toBe(1);
    expect(payments[0].planId).toBe(plan.id);

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(204);

    // 再次绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set('Authorization', `Bearer ${uat.token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
      .expect(200);

    // 查看order, 不增加
    orders = await orderService.list({
      externalId,
    });

    expect(orders.length).toBe(1);
    expect(orders[0].channel).toBe(PlanChannel.DEVICE_FIRST_BIND);
    expect(orders[0].planId).toBe(plan.id);

    // 查看payment, 不增加
    payments = await paymentService.list({
      orderId: orders[0].id,
    });

    expect(payments.length).toBe(1);
    expect(payments[0].planId).toBe(plan.id);
  });
});

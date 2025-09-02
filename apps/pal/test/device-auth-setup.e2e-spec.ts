import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
  getProjectGear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { OnlyToken, restrictToken } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { delay } from "@repo/ts-utils/time";
import { toPlainObject } from "lodash";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import {
  CharacterModule,
  CharacterService,
  CharacterType,
} from "src/character";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { DeviceAuth, DeviceAuthModule } from "src/device-auth";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { LabelModule } from "src/label/label.module";
import { PresetPromptModule } from "src/preset-prompt";
import { TagModule } from "src/tag";
import { TtsModelModule, TtsModelService } from "src/tts-model";
import { TunedLLMModule, TunedLLMService } from "src/tuned-llm";
import { UserModule, UserService } from "src/user";
import {
  VirtualDevice,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";
import { VoiceModule, VoiceService } from "src/voice";

import { generateSn, mockUser } from "./factory";

describe("device-auth-setup (e2e)", () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let tunedLLMService: TunedLLMService;
  let voiceService: VoiceService;
  let userService: UserService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-device-auth-setup-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        CharacterModule,
        DeviceLogModule,
        VirtualDeviceModule,
        TtsModelModule,
        TunedLLMModule,
        VoiceModule,
        UserModule,
        EventEmitterModule.forRoot(),
        TagModule,
        PresetPromptModule,
        DeviceAuthModule,
        LabelModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    })
      .overrideProvider(DeviceLogBackupProcessor)
      .useFactory({
        factory: (service, queue) => {
          const processor = new DeviceLogBackupProcessor(service, queue);
          processor.onModuleInit = async () => {};
          return processor;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    characterService = moduleFixture.get<CharacterService>(CharacterService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    userService = moduleFixture.get<UserService>(UserService);
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it.only("device auth", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const token = userMocked.token;
    const key = userMocked.key;
    const ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    const voice = await voiceService.create({
      name: "xxx",
      ttsModelId: ttsModel.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    });
    const tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    });
    const character = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx", avatar: "https://picsum.photos/200" },
      animator: { name: "xxx", avatar: "https://picsum.photos/200" },
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    });

    //App 创建虚拟设备
    const virtualDeviceResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        name: "virtual-one",
        avatar: "https://avatars.githubusercontent.com/u/96055434",
        uid: user.id,
        characterId: character.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice: VirtualDevice = virtualDeviceResp.body;
    expect(virtualDevice).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();
    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    const deviceAuthRes = await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(deviceAuthRes).toBeDefined();
    const deviceAuth: DeviceAuth = deviceAuthRes.body;

    // 校验 Device 的绑定情况
    const deviceAfterBindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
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
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: "createAt",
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
      .post("/device-auth/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const refreshResult: DeviceAuth = refreshRes.body;
    expect(refreshResult.token).toBeDefined();

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    const deviceAfterUnbindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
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
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: "-createAt",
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
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 校验 Device 的绑定情况
    const deviceRebindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceRebind = deviceRebindResp.data as Gear;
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
      type: [DeviceLogType.VD_BINDING_CHANGED],
      userId: user.id,
      _sort: "createAt",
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
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 使用 vd 中的方法进行绑定
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@bind`)
      .send({ eid: device.eid })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 校验 Device 的绑定情况
    const deviceBindForThirdResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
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
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: deviceRebind.id,
        },
      });
    } catch (error) {
      console.error(error);
    }
  });

  it("device auth no virtual device is bound", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const token = userMocked.token;
    const key = userMocked.key;
    const ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    const voice = await voiceService.create({
      name: "xxx",
      ttsModelId: ttsModel.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    });
    const tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    });
    const character = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx", avatar: "https://picsum.photos/200" },
      animator: { name: "xxx", avatar: "https://picsum.photos/200" },
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    });

    //App 创建虚拟设备
    const virtualDeviceResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        name: "virtual-one",
        avatar: "https://avatars.githubusercontent.com/u/96055434",
        uid: user.id,
        characterId: character.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice: VirtualDevice = virtualDeviceResp.body;
    expect(virtualDevice).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();
    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });
    //绑定设备
    const deviceAuthRes = await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(deviceAuthRes).toBeDefined();
    const deviceAuth: DeviceAuth = deviceAuthRes.body;

    const deviceAfterBindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceAfterBind = deviceAfterBindResp.data;

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 校验解绑状态刷新token
    const refreshResUnbind = await request(app.getHttpServer())
      .post("/device-auth/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
    // 确认响应体与预期一致
    const expectedResponse = {
      code: "VIRTUAL_DEVICE_NOT_BIND",
      message: "Cannot refresh token: no virtual device is bound.",
      details: [
        {
          field: "key",
          message: "No virtual device is bound to refresh the token.",
        },
      ],
    };
    expect(refreshResUnbind.body).toEqual(expectedResponse);

    try {
      if (user) await userService.delete(user.id);
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: deviceAfterBind.id as string,
        },
      });
    } catch (error) {
      console.error(error);
    }
  });

  it("the user to which the virtual device belongs is different from the user in the token", async () => {
    const userMocked = await mockUser(true);
    const user = userMocked.user;
    const token = userMocked.token;
    const key = userMocked.key;
    const ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    const voice = await voiceService.create({
      name: "xxx",
      ttsModelId: ttsModel.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    });
    const tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    });
    const character = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx", avatar: "https://picsum.photos/200" },
      animator: { name: "xxx", avatar: "https://picsum.photos/200" },
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    });

    //App 创建虚拟设备
    const virtualDeviceResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        name: "virtual-one",
        avatar: "https://avatars.githubusercontent.com/u/96055434",
        uid: user.id,
        characterId: character.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice: VirtualDevice = virtualDeviceResp.body;
    expect(virtualDevice).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes = await restrictToken({
      body: {
        key,
        expiresIn: "5m",
      },
    });
    const uat: OnlyToken = uatRes.data;
    expect(uat).toBeDefined();
    // Device 初始化
    const device = {
      eid: faker.string.uuid(),
      sn: generateSn(),
    };
    await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });

    // 绑定设备
    const deviceAuthRes = await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(deviceAuthRes).toBeDefined();
    const deviceAuth: DeviceAuth = deviceAuthRes.body;
    const deviceAfterBindResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${device.eid}`,
      },
    });
    const deviceAfterBind = deviceAfterBindResp.data;

    // 刷新token
    const refreshRes = await request(app.getHttpServer())
      .post("/device-auth/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const refreshResult: DeviceAuth = refreshRes.body;
    expect(refreshResult.token).toBeDefined();

    // 解绑
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@unbind`)
      .set("Authorization", `Bearer ${uat.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    //创建用户2
    const userMocked2 = await mockUser(true);
    const user2 = userMocked2.user;
    const token2 = userMocked2.token;
    const key2 = userMocked2.key;
    const ttsModel2 = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    const voice2 = await voiceService.create({
      name: "xxx",
      ttsModelId: ttsModel2.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    });
    const tunedLLM2 = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    });
    const character2 = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx", avatar: "https://picsum.photos/200" },
      animator: { name: "xxx", avatar: "https://picsum.photos/200" },
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice2.id,
      tunedLLMId: tunedLLM2.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    });

    //App 创建基于用户2的虚拟设备2
    const virtualDeviceResp2 = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        name: "virtual-one",
        avatar: "https://avatars.githubusercontent.com/u/96055434",
        uid: user2.id,
        characterId: character2.id,
      })
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice2: VirtualDevice = virtualDeviceResp2.body;
    expect(virtualDevice2).toBeDefined();

    //App 申请临时的 User Access Token
    const uatRes2 = await restrictToken({
      body: {
        key: key2,
        expiresIn: "5m",
      },
    });
    const uat2: OnlyToken = uatRes2.data;
    expect(uat2).toBeDefined();

    // 绑定设备
    const deviceAuthRes2 = await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice2.id,
        eid: device.eid,
      })
      .set("Authorization", `Bearer ${uat2.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(deviceAuthRes2).toBeDefined();
    const deviceAuth2: DeviceAuth = deviceAuthRes2.body;

    // 刷新token
    const refreshRes2 = await request(app.getHttpServer())
      .post("/device-auth/refresh-token")
      .send({ key: deviceAuth2.key })
      .set("Authorization", `Bearer ${deviceAuth2.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const refreshResult2: DeviceAuth = refreshRes2.body;
    expect(refreshResult2.token).toBeDefined();

    // 校验设备用户和session中用户不一致的问题
    const refreshResUnbind = await request(app.getHttpServer())
      .post("/device-auth/refresh-token")
      .send({ key: deviceAuth.key })
      .set("Authorization", `Bearer ${deviceAuth.token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
    // 确认响应体与预期一致
    const expectedResponse = {
      code: "VIRTUAL_DEVICE_NOT_MATCH_USER",
      message:
        "Cannot refresh token: virtual device does not belong to the user.",
      details: [
        {
          field: "key",
          message:
            "The virtual device is not associated with the current user.",
        },
      ],
    };
    expect(refreshResUnbind.body).toEqual(expectedResponse);

    try {
      if (user) await userService.delete(user.id);
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: deviceAfterBind.id as string,
        },
      });

      if (user2) await userService.delete(user2.id);
    } catch (error) {
      console.error(error);
    }
  });
});

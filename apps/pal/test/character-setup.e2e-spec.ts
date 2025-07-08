import {
  createProjectGear,
  deleteProjectGear,
  Gear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { createSession } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { delay, splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { lodash } from "@repo/ts-utils/lodash";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import {
  Character,
  CharacterModule,
  CharacterService,
  CharacterType,
} from "src/character";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { DeviceAuthModule } from "src/device-auth";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { MembershipModule } from "src/membership";
import { PresetPromptModule } from "src/preset-prompt";
import { SubscriptionModule } from "src/subscription";
import { PendingRenewSubscriptionProcessor } from "src/subscription/pending-renew-subscription.processor";
import { TagModule } from "src/tag";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { TunedLLM, TunedLLMModule, TunedLLMService } from "src/tuned-llm";
import { PalUser } from "src/user/entities/user.entity";
import {
  VirtualDevice,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { generateSn } from "./factory";
import { mockUser } from "./factory/user";

describe("character-setup (e2e)", () => {
  let app: INestApplication;
  let characterService: CharacterService;
  let deviceLogService: DeviceLogService;
  let virtualDeviceService: VirtualDeviceService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let tunedLLMService: TunedLLMService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;
  let tunedLLM: TunedLLM;
  let characterIP: Character;
  let characterPreset: Character;
  let gear: Gear;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-character-setup-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        CharacterModule,
        DeviceLogModule,
        VirtualDeviceModule,
        TtsModelModule,
        VoiceModule,
        TunedLLMModule,
        EventEmitterModule.forRoot(),
        TagModule,
        PresetPromptModule,
        DeviceAuthModule,
        MembershipModule,
        DeviceLogModule,
        SubscriptionModule,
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
      .overrideProvider(PendingRenewSubscriptionProcessor)
      .useFactory({
        factory: (service, queue) => {
          const processor = new PendingRenewSubscriptionProcessor(
            service,
            queue,
          );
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
    voiceService = moduleFixture.get<VoiceService>(VoiceService);
    tunedLLMService = moduleFixture.get<TunedLLMService>(TunedLLMService);

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    ttsModel = await ttsModelService.create({
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    });
    voice = await voiceService.create({
      name: "Test voice name",
      voicer: "Test voicer",
      ttsModelId: ttsModel.id,
      parameter: "Test voice parameter",
      showcase: "Test voice showcase",
    });
    tunedLLM = await tunedLLMService.create({
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: "tunedLLM-key",
    });

    const gearResp = await createProjectGear({
      path: {
        projectKeyOrId: settings.aiot.project.key,
      },
      body: {
        eid: Math.random().toString(36).substring(7),
        sn: generateSn(),
      },
    });
    gear = gearResp.data;

    characterIP = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx" },
      animator: { name: "xxx" },
      bgColor: "xxx",
      portraitPhotoUrl: "xxx",
      story: "xxx",
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.IP,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
    });

    characterPreset = await characterService.create({
      avatar: "xxx",
      designer: { name: "xxx" },
      animator: { name: "xxx" },
      bgColor: "xxx",
      portraitPhotoUrl: "xxx",
      story: "xxx",
      gender: Gender.FEMALE,
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: CharacterType.PRESET,
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
    });
  });

  afterEach(async () => {
    try {
      await deleteProjectGear({
        path: {
          projectKeyOrId: settings.aiot.project.key,
          gearId: gear.id,
        },
      });
    } catch (error) {
      console.error(error);
    }
    // drop the database

    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  // 选择现有角色创建设备
  it("Choose IP character to create device", async () => {
    let virtualDevice: VirtualDevice;
    // 创建虚拟设备
    const createResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(createResp.statusCode).toBe(201);
    virtualDevice = createResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.uid).toBe(user.id);
    await delay(1000);
    //校验日志
    let logs = await deviceLogService.list({
      type: [DeviceLogType.VD_CREATED],
      userId: user.id,
      _sort: "createAt",
    });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        virtualDevice: {
          ...lodash.pick(virtualDevice, [
            "characterId",
            "child",
            "avatar",
            "gender",
            "name",
            "prompt",
            "story",
            "voidId",
          ]),
          presetPromptIds: lodash.map(virtualDevice.presetPrompts || [], "id"),
        },
      }),
    );

    // 选择IP角色
    let updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        characterId: characterIP.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    await delay(1000);
    //校验日志
    logs = await deviceLogService.list({
      type: [DeviceLogType.VD_UPDATED],
      userId: user.id,
      _sort: "createAt",
    });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
      characterIds: [characterIP.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        updateReq: { characterId: characterIP.id },
        virtualDevice: {
          ...lodash.pick(virtualDevice, [
            "characterId",
            "child",
            "avatar",
            "gender",
            "name",
            "prompt",
            "story",
            "voidId",
          ]),
          presetPromptIds: lodash.map(virtualDevice.presetPrompts || [], "id"),
        },
        beforeUpdatedVirtualDevice: createResp.body,
      }),
    );

    // 设置角色头像和名称
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: "Character name",
        avatar: "Character avatar",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.name).toBe("Character name");
    expect(virtualDevice.avatar).toBe("Character avatar");

    // 设置儿童信息
    const child = {
      name: "Kid name",
      calcAge: 3,
      birthday: dayjs("2020-03-12").toISOString(),
      gender: Gender.FEMALE,
      calcGender: Gender.FEMALE,
      relationship: "Relationship with kids",
    };
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        child,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.child).toMatchObject(child);

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid: user.id,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    //绑定设备
    await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: gear.eid,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const virtualDeviceAfterBind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceAfterBind).toBeDefined();
    expect(virtualDeviceAfterBind.gearId).toBe(gear.id);
    expect(virtualDeviceAfterBind.deviceSn).toBe(gear.sn);

    // 删除虚拟设备
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);
    await delay(1000);
    //校验日志
    logs = await deviceLogService.list({
      type: [DeviceLogType.VD_DELETED],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
      }),
    );
  });

  // 选择自定义角色创建设备
  it("Choose custom character to create device", async () => {
    let virtualDevice: VirtualDevice;
    // 创建虚拟设备
    const createResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(createResp.statusCode).toBe(201);
    virtualDevice = createResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.uid).toBe(user.id);

    // 选择内置角色
    let updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        characterId: characterPreset.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();

    // 设置角色性别
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        gender: Gender.MALE,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.gender).toBe(Gender.MALE);

    // 设置角色声音
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        voiceId: voice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.voiceId).toBe(voice.id);

    // 设置角色背景故事
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        story: "Character story",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.story).toBe("Character story");

    // 设置角色头像和名称
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        name: "Character name",
        avatar: "Character avatar",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.name).toBe("Character name");
    expect(virtualDevice.avatar).toBe("Character avatar");

    // 设置儿童信息
    const child = {
      name: "Kid name",
      calcAge: 3,
      birthday: dayjs("2020-03-12").toISOString(),
      gender: Gender.FEMALE,
      calcGender: Gender.FEMALE,
      relationship: "Relationship with kids",
    };
    updateResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}`)
      .send({
        child,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp.statusCode).toBe(200);
    virtualDevice = updateResp.body;
    expect(virtualDevice).toBeDefined();
    expect(virtualDevice.child).toMatchObject(child);

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid: user.id,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    //绑定设备
    await request(app.getHttpServer())
      .post("/device-auth/setup")
      .send({
        vid: virtualDevice.id,
        eid: gear.eid,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const virtualDeviceAfterBind = await virtualDeviceService.get(
      virtualDevice.id,
    );
    expect(virtualDeviceAfterBind).toBeDefined();
    expect(virtualDeviceAfterBind.gearId).toBe(gear.id);
    expect(virtualDeviceAfterBind.deviceSn).toBe(gear.sn);
  });
});

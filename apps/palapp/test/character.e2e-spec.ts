import { faker } from "@faker-js/faker";
import {
  createProjectGear,
  deleteProjectGear,
  Gear,
} from "@haivivi/aiot-sdk-ts-fetch";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  AccessPolicy,
  bindDevice,
  createAccessPolicy,
  createCharacter,
  createTag,
  createTtsModel,
  createTunedLlm,
  createVirtualDevice,
  createVoice,
  deleteAccessPolicy,
  deleteCharacter,
  deleteTag,
  deleteTtsModel,
  deleteTunedLlm,
  deleteVirtualDevice,
  deleteVoice,
  Tag,
  TtsModel,
  TunedLLM,
  VirtualDevice,
  Voice,
} from "@haivivi/pal-sdk-ts-fetch";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import {
  CharacterModule,
  CharacterTypeEnum,
  GenderEnum,
  PalAppCharacter,
} from "src/character";
import { settings } from "src/config";
import { SerialNumber } from "src/device";
import { PalAppUser } from "src/user/entities/user.entity";

import { generateSn } from "./factory/device";
import { mockUser } from "./factory/user";

describe("Character (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let ttsModel: TtsModel;
  let tunedLLM: TunedLLM;
  let tag: Tag;
  let voice: Voice;
  let character: PalAppCharacter;
  let character2: PalAppCharacter;
  let virtualDevice: VirtualDevice;
  let gear: Gear;
  let token: string;
  let accessPolicy1: AccessPolicy;
  let accessPolicy2: AccessPolicy;
  let accessPolicy3: AccessPolicy;
  const device = {
    eid: faker.string.uuid(),
    sn: generateSn(),
  };
  let series: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-character-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        CharacterModule,
        CacheModule.register({
          isGlobal: true,
          store: memcachedStore,
          driver: MemCache,
          max: 100,
          ttl: 5,
          // Store-specific configuration:
          options: {
            hosts: [settings.memcached.url],
          },
        }),
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    const authClientService =
      moduleFixture.get<AuthClientService>(AuthClientService);
    await authClientService.refreshToken();
    await app.init();

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    const ttsModelResp = await createTtsModel({
      body: {
        name: faker.person.fullName(),
        vendor: faker.person.fullName(),
        driver: faker.person.fullName(),
        parameter: JSON.stringify({}),
        secrets: "",
      },
    });
    ttsModel = ttsModelResp.data;

    const voiceResp = await createVoice({
      body: {
        name: faker.person.fullName(),
        ttsModelId: ttsModel.id,
        avatar: faker.image.avatar(),
        voicer: faker.person.fullName(),
        parameter: "{}",
        showcase: faker.string.sample(),
      },
    });
    voice = voiceResp.data;

    const tunedLLMResp = await createTunedLlm({
      body: {
        name: faker.person.fullName(),
        llm: faker.person.fullName(),
        driver: faker.person.fullName(),
        parameter: JSON.stringify({}),
        secrets: "",
        key: faker.string.uuid(),
      },
    });
    tunedLLM = tunedLLMResp.data;

    const tagResp = await createTag({
      body: {
        name: faker.person.fullName(),
        color: faker.internet.color(),
      },
    });
    tag = tagResp.data;

    const virtualDeviceResp = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = virtualDeviceResp.data;

    const gearResp = await createProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      body: {
        eid: device.eid,
        sn: device.sn,
      },
    });
    gear = gearResp.data;

    await bindDevice({
      path: {
        virtualDeviceId: virtualDevice.id,
      },
      body: {
        eid: device.eid,
      },
    });

    let characterResp = await createCharacter({
      body: {
        displayOrder: 101,
        type: CharacterTypeEnum.IP,
        age: 10,
        animator: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        avatar: faker.image.avatar(),
        bgColor: "#FFFFE0",
        designer: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        gender: GenderEnum.MALE,
        intro: faker.person.fullName(),
        name: faker.person.fullName(),
        parameter: "",
        portraitPhotoUrl: faker.image.url(),
        prompt: faker.lorem.sentence(),
        story: faker.lorem.sentence(),
        tagIds: [tag.id],
        tunedLLMId: tunedLLM.id,
        voiceId: voice.id,
      },
    });
    character = PalAppCharacter.transToInstance(characterResp.data);
    characterResp = await createCharacter({
      body: {
        displayOrder: 101,
        type: CharacterTypeEnum.PRESET,
        age: 10,
        animator: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        avatar: faker.image.avatar(),
        bgColor: "#FFFFE0",
        designer: {
          name: faker.person.fullName(),
          avatar: faker.image.avatar(),
        },
        gender: GenderEnum.MALE,
        intro: faker.person.fullName(),
        name: faker.person.fullName(),
        parameter: "",
        portraitPhotoUrl: faker.image.url(),
        prompt: faker.lorem.sentence(),
        story: faker.lorem.sentence(),
        tagIds: [tag.id],
        tunedLLMId: tunedLLM.id,
        voiceId: voice.id,
      },
    });
    character2 = PalAppCharacter.transToInstance(characterResp.data);

    let accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "CHARACTER",
        resource: character.id,
        displayOrder: 1,
      },
    });
    accessPolicy1 = accessPolicyResp.data;

    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "CHARACTER_FIGURINE",
        resource: character.id,
        displayOrder: 2,
      },
    });
    accessPolicy2 = accessPolicyResp.data;

    series = SerialNumber.decodeSn(device.sn).model.toString();
    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: series,
        scopeLevel: "DEVICE_SERIES_CODE",
        resourceType: "CHARACTER",
        resource: character2.id,
        displayOrder: 3,
      },
    });
    accessPolicy3 = accessPolicyResp.data;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteTtsModel({ path: { ttsModelId: ttsModel.id } });
      await deleteTunedLlm({ path: { tunedLLMId: tunedLLM.id } });
      await deleteTag({ path: { tagId: tag.id } });
      await deleteVoice({ path: { voiceId: voice.id } });
      await deleteVirtualDevice({
        path: { virtualDeviceId: virtualDevice.id },
      });
      await deleteCharacter({ path: { characterId: character.id } });
      await deleteCharacter({ path: { characterId: character2.id } });
      await deleteProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: gear.id,
        },
      });
      await deleteAccessPolicy({
        path: {
          accessPolicyId: accessPolicy1.id,
        },
      });
      await deleteAccessPolicy({
        path: {
          accessPolicyId: accessPolicy2.id,
        },
      });
      await deleteAccessPolicy({
        path: {
          accessPolicyId: accessPolicy3.id,
        },
      });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // 断开 cacheManager
    const cacheManager = app.get(CACHE_MANAGER);
    if (cacheManager) {
      // 清理所有缓存
      if (cacheManager.reset) {
        await cacheManager.reset();
      }

      // 断开连接并等待完成
      if (cacheManager.store?.getClient) {
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error("Cache disconnect timeout"));
          }, 5000);

          try {
            cacheManager.store.getClient((_: any, { client }: any) => {
              if (client && client.disconnect) {
                client.disconnect();
              }
              clearTimeout(timeout);
              resolve();
            });
          } catch (error) {
            clearTimeout(timeout);
            resolve(); // 即使失败也继续，避免阻塞测试
          }
        }).catch(() => {
          // 忽略超时错误，继续清理流程
        });
      }
    }
    // close app
    await app.close();
  });

  it("List characters", async () => {
    // 获取角色列表 series
    let listCharacterResp = await request(app.getHttpServer())
      .get(`/characters?series=${series}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    let characterList = listCharacterResp.body;
    expect(characterList).toBeDefined();
    expect(characterList.length).toBe(2);

    // 获取角色列表 type=IP
    listCharacterResp = await request(app.getHttpServer())
      .get("/characters?type=IP")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    characterList = listCharacterResp.body;
    expect(characterList).toBeDefined();
    expect(characterList.length).toBe(1);

    // 获取角色列表 figurine=true
    listCharacterResp = await request(app.getHttpServer())
      .get("/characters?figurine=true")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    characterList = listCharacterResp.body;
    expect(characterList).toBeDefined();
    expect(characterList.length).toBe(1);

    // 获取角色列表 virtualDeviceId查询
    listCharacterResp = await request(app.getHttpServer())
      .get(`/characters?virtualDeviceId=${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    characterList = listCharacterResp.body;
    expect(characterList).toBeDefined();
    expect(characterList.length).toBe(2);
  });

  it("Get character", async () => {
    // 获取角色(成功)
    const characterResp = await request(app.getHttpServer())
      .get(`/characters/${character.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const characterFounded = characterResp.body;
    expect(characterFounded).toBeDefined();
    expect(JSON.stringify(characterFounded)).toMatch(JSON.stringify(character));
  });

  afterAll(async () => {
    // 确保清理所有剩余的定时器
    jest.clearAllTimers();
  }, 10000);
});

import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  AccessPolicy,
  createAccessPolicy,
  createCharacter,
  createTag,
  createTtsModel,
  createTunedLlm,
  createVoice,
  deleteAccessPolicy,
  deleteCharacter,
  deleteTag,
  deleteTtsModel,
  deleteTunedLlm,
  deleteVoice,
  Tag,
  TtsModel,
  TunedLLM,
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
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("Character Cache (e2e)", () => {
  let app: INestApplication;

  // User 1 resources
  let user1: PalAppUser;
  let token1: string;
  let accessPolicy1: AccessPolicy; // user1 -> character1

  // User 2 resources
  let user2: PalAppUser;
  let token2: string;
  let accessPolicy2: AccessPolicy; // user2 -> character2

  // Shared resources
  let ttsModel: TtsModel;
  let tunedLLM: TunedLLM;
  let tag: Tag;
  let voice: Voice;
  let character1: PalAppCharacter;
  let character2: PalAppCharacter;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-character-cache-e2e`;

  // Helper function to sleep
  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  // Helper function to get character list
  const getCharacterList = async (token: string, query?: string) => {
    return request(app.getHttpServer())
      .get(`/characters${query || ""}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
  };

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
          ttl: 2, // 2秒默认TTL，但@Cache装饰器会覆盖为settings.response.cache.ttl(5秒)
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

    // Create shared resources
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

    // Create characters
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
        name: "Character 1",
        parameter: "",
        portraitPhotoUrl: faker.image.url(),
        prompt: faker.lorem.sentence(),
        story: faker.lorem.sentence(),
        tagIds: [tag.id],
        tunedLLMId: tunedLLM.id,
        voiceId: voice.id,
      },
    });
    character1 = PalAppCharacter.transToInstance(characterResp.data);

    characterResp = await createCharacter({
      body: {
        displayOrder: 102,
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
        gender: GenderEnum.FEMALE,
        intro: faker.person.fullName(),
        name: "Character 2",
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

    // Create User 1
    const userMocked1 = await mockUser(true);
    user1 = userMocked1.user;
    token1 = userMocked1.token;

    // Create User 2
    const userMocked2 = await mockUser(true);
    user2 = userMocked2.user;
    token2 = userMocked2.token;

    // Create access policies - simplified for cache testing
    // User1 can access character1 only
    let accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked1.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "CHARACTER",
        resource: character1.id,
        displayOrder: 1,
      },
    });
    accessPolicy1 = accessPolicyResp.data;

    // User2 can access character2 only
    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked2.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "CHARACTER",
        resource: character2.id,
        displayOrder: 1,
      },
    });
    accessPolicy2 = accessPolicyResp.data;
  });

  afterEach(async () => {
    try {
      // Clean up users
      await deleteUser({ path: { userId: user1.id } });
      await deleteUser({ path: { userId: user2.id } });

      // Clean up shared resources
      await deleteTtsModel({ path: { ttsModelId: ttsModel.id } });
      await deleteTunedLlm({ path: { tunedLLMId: tunedLLM.id } });
      await deleteTag({ path: { tagId: tag.id } });
      await deleteVoice({ path: { voiceId: voice.id } });

      // Clean up characters
      await deleteCharacter({ path: { characterId: character1.id } });
      await deleteCharacter({ path: { characterId: character2.id } });

      // Clean up access policies
      await deleteAccessPolicy({
        path: { accessPolicyId: accessPolicy1.id },
      });
      await deleteAccessPolicy({
        path: { accessPolicyId: accessPolicy2.id },
      });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();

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

  it("Cache isolation between different users", async () => {
    // User1 requests character list (should see character1 only)
    const resp1 = await getCharacterList(token1);
    expect(resp1.body).toBeDefined();
    expect(resp1.body.length).toBe(1);
    expect(resp1.body[0].id).toBe(character1.id);

    // User2 requests character list (should see character2 only)
    const resp2 = await getCharacterList(token2);
    expect(resp2.body).toBeDefined();
    expect(resp2.body.length).toBe(1);
    expect(resp2.body[0].id).toBe(character2.id);

    // Verify caches are isolated - make same requests again
    const cachedResp1 = await getCharacterList(token1);
    const cachedResp2 = await getCharacterList(token2);

    // Should get same results from cache
    expect(cachedResp1.body.length).toBe(1);
    expect(cachedResp1.body[0].id).toBe(character1.id);
    expect(cachedResp2.body.length).toBe(1);
    expect(cachedResp2.body[0].id).toBe(character2.id);

    // Verify different users have different cache data
    expect(cachedResp1.body[0].id).not.toBe(cachedResp2.body[0].id);
  });

  it("Cache hit after deleting access policy", async () => {
    // User1 first request - should see 1 character
    const beforeDelete = await getCharacterList(token1);
    expect(beforeDelete.body.length).toBe(1);
    expect(beforeDelete.body[0].id).toBe(character1.id);

    // Delete access policy for user1 (remove access to character1)
    await deleteAccessPolicy({
      path: { accessPolicyId: accessPolicy1.id },
    });

    // Immediately request again (within cache TTL) - should still see cached result
    const afterDelete = await getCharacterList(token1);
    expect(afterDelete.body.length).toBe(1); // Still 1 from cache
    expect(afterDelete.body[0].id).toBe(character1.id);

    // Verify user2 is not affected
    const user2Resp = await getCharacterList(token2);
    expect(user2Resp.body.length).toBe(1);
    expect(user2Resp.body[0].id).toBe(character2.id);
  });

  it("Cache expiration after TTL", async () => {
    // User1 first request - should see 1 character
    const beforeDelete = await getCharacterList(token1);
    expect(beforeDelete.body.length).toBe(1);
    expect(beforeDelete.body[0].id).toBe(character1.id);

    // Delete access policy for user1 (remove access to character1)
    await deleteAccessPolicy({
      path: { accessPolicyId: accessPolicy1.id },
    });

    // Wait for cache to expire (TTL is 5 seconds from settings.response.cache.ttl, wait 5.5 seconds)
    await sleep(5500);

    // Request again after cache expiration - should see updated result (empty)
    const afterExpire = await getCharacterList(token1);
    expect(afterExpire.body.length).toBe(0); // Now no characters accessible

    // Verify user2 is still not affected
    const user2Resp = await getCharacterList(token2);
    expect(user2Resp.body.length).toBe(1);
    expect(user2Resp.body[0].id).toBe(character2.id);
  }, 10000); // 设置10秒超时，因为需要等待5.5秒缓存过期

  it("Cache with query parameters", async () => {
    // Test that different query parameters create different cache keys
    const resp1 = await getCharacterList(token1, "?type=IP");
    const resp2 = await getCharacterList(token1, "?type=PRESET");
    const resp3 = await getCharacterList(token1); // No query

    // IP type should return character1 (character1 is IP type)
    expect(resp1.body.length).toBe(1);
    expect(resp1.body[0].id).toBe(character1.id);

    // PRESET type should return 0 (character1 is IP, not PRESET)
    expect(resp2.body.length).toBe(0);

    // No filter should return all accessible (character1 only)
    expect(resp3.body.length).toBe(1);
    expect(resp3.body[0].id).toBe(character1.id);

    // Make same requests again to verify cache works with different query params
    const cachedResp1 = await getCharacterList(token1, "?type=IP");
    const cachedResp2 = await getCharacterList(token1, "?type=PRESET");
    const cachedResp3 = await getCharacterList(token1);

    expect(cachedResp1.body.length).toBe(1);
    expect(cachedResp1.body[0].id).toBe(character1.id);
    expect(cachedResp2.body.length).toBe(0);
    expect(cachedResp3.body.length).toBe(1);
    expect(cachedResp3.body[0].id).toBe(character1.id);
  });

  afterAll(async () => {
    // 确保清理所有剩余的定时器
    jest.clearAllTimers();
  }, 10000);
});

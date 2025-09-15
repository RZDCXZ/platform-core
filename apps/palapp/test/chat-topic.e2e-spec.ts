import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  AccessPolicy,
  createAccessPolicy,
  createCharacter,
  createChatTopic,
  deleteAccessPolicy,
  deleteCharacter,
  deleteChatTopic,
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
import { CharacterTypeEnum, GenderEnum, PalAppCharacter } from "src/character";
import { ChatTopicModule, PalAppChatTopic } from "src/chat-topic";
import { settings } from "src/config";
import { PalAppUser } from "src/user/entities/user.entity";

import { mockUser } from "./factory/user";

describe("ChatTopic (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let chatTopic: PalAppChatTopic;
  let character: PalAppCharacter;
  let accessPolicy1: AccessPolicy;
  let accessPolicy2: AccessPolicy;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-chat-topic-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        ChatTopicModule,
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

    const chatTopicResp = await createChatTopic({
      body: {
        title: "chat topic",
        subtitle: "subtitle",
        description: "description",
        virtualDeviceCount: 1,
        prompt: "prompt",
        themeColor: "#ffffff",
      },
    });
    chatTopic = PalAppChatTopic.transToInstance(chatTopicResp.data);

    const characterResp = await createCharacter({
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
      },
    });
    character = PalAppCharacter.transToInstance(characterResp.data);

    let accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "CHAT_TOPIC",
        resource: chatTopic.id,
        displayOrder: 1,
      },
    });

    accessPolicy1 = accessPolicyResp.data;

    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: character.id,
        scopeLevel: "CHARACTER",
        resourceType: "CHAT_TOPIC",
        resource: chatTopic.id,
        displayOrder: 2,
      },
    });
    accessPolicy2 = accessPolicyResp.data;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteChatTopic({ path: { chatTopicId: chatTopic.id } });
      await deleteCharacter({ path: { characterId: character.id } });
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

  it("List chatTopics", async () => {
    // 获取聊天主题列表 无characterId过滤（用户范围内的聊天主题）
    let listChatTopicsResp = await request(app.getHttpServer())
      .get("/chat-topics")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const userScopeChatTopicList = listChatTopicsResp.body;
    expect(userScopeChatTopicList).toBeDefined();
    expect(Array.isArray(userScopeChatTopicList)).toBe(true);

    // 获取聊天主题列表 characterId=character.id过滤（特定角色的聊天主题）
    listChatTopicsResp = await request(app.getHttpServer())
      .get(`/chat-topics?characterId=${character.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const characterScopeChatTopicList = listChatTopicsResp.body;
    expect(characterScopeChatTopicList).toBeDefined();
    expect(characterScopeChatTopicList.length).toBe(1);
  });

  it("Get chatTopic", async () => {
    // 获取聊天主题(成功)
    const chatTopicResp = await request(app.getHttpServer())
      .get(`/chat-topics/${chatTopic.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const chatTopicFounded = chatTopicResp.body;
    expect(chatTopicFounded).toBeDefined();
    expect(JSON.stringify(chatTopicFounded)).toMatch(JSON.stringify(chatTopic));
  });

  afterAll(async () => {
    // 确保清理所有剩余的定时器
    jest.clearAllTimers();
  }, 10000);
});

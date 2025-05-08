import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createAccessPolicy,
  createCharacter,
  createTag,
  createTtsModel,
  createTunedLlm,
  createVoice,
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
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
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

describe("Character (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let ttsModel: TtsModel;
  let tunedLLM: TunedLLM;
  let tag: Tag;
  let voice: Voice;
  let character: PalAppCharacter;
  let token: string;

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
        tagIds: [tag.id],
        tunedLLMId: tunedLLM.id,
        voiceId: voice.id,
      },
    });
    character = PalAppCharacter.transToInstance(characterResp.data);

    await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "NAMESPACE",
        resourceType: "CHARACTER",
        resource: character.id,
        displayOrder: 1,
      },
    });
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteTtsModel({ path: { ttsModelId: ttsModel.id } });
      await deleteTunedLlm({ path: { tunedLLMId: tunedLLM.id } });
      await deleteTag({ path: { tagId: tag.id } });
      await deleteVoice({ path: { voiceId: voice.id } });
      await deleteCharacter({ path: { characterId: character.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // 断开 cacheManager
    const cacheManager = app.get(CACHE_MANAGER);
    if (cacheManager && cacheManager.store?.getClient) {
      cacheManager.store.getClient((_: any, { client }: any) => {
        client.disconnect();
      });
    }
    // close app
    await app.close();
  });

  it("List characters", async () => {
    // 获取声音列表
    const listCharacterResp = await request(app.getHttpServer())
      .get("/characters")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const characterList1 = listCharacterResp.body;
    expect(characterList1).toBeDefined();
    expect(characterList1.length).toBeGreaterThanOrEqual(1);
  });

  it("Get character", async () => {
    // 获取声音(成功)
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
});

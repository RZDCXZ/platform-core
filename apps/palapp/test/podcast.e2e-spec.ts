import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  AccessPolicy,
  createAccessPolicy,
  createCharacter,
  createPodcast,
  createTunedLlm,
  createVirtualDevice,
  deleteAccessPolicy,
  deleteCharacter,
  deletePodcast,
  deleteTunedLlm,
  TunedLLM,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { VirtualDeviceChatMode } from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { CharacterTypeEnum, GenderEnum, PalAppCharacter } from "src/character";
import { settings } from "src/config";
import { PalAppPodcast } from "src/podcast/entities/podcast.entity";
import { PodcastModule } from "src/podcast/podcast.module";
import { PalAppUser } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import { mockUser } from "./factory/user";

describe("Podcast (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let tunedLlm: TunedLLM;
  let podcast: PalAppPodcast;
  let character: PalAppCharacter;
  let accessPolicy1: AccessPolicy;
  let accessPolicy2: AccessPolicy;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-podcast-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        PodcastModule,
        VirtualDeviceModule,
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

    const tunedLlmResp = await createTunedLlm({
      body: {
        name: faker.person.fullName(),
        key: faker.string.nanoid(),
        llm: faker.word.noun(),
        driver: JSON.stringify({}),
        secrets: faker.string.sample(),
        parameter: JSON.stringify({}),
      },
    });
    tunedLlm = tunedLlmResp.data;

    const podcastResp = await createPodcast({
      body: {
        title: faker.lorem.sentence(),
        description: faker.lorem.paragraph(),
        prompt: faker.word.noun(),
        tunedLLMId: tunedLlm.id,
      },
    });
    podcast = PalAppPodcast.transToInstance(podcastResp.data);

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
        resourceType: "PODCAST",
        resource: podcast.id,
        displayOrder: 1,
      },
    });

    accessPolicy1 = accessPolicyResp.data;

    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: character.id,
        scopeLevel: "CHARACTER",
        resourceType: "PODCAST",
        resource: podcast.id,
        displayOrder: 2,
      },
    });
    accessPolicy2 = accessPolicyResp.data;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteTunedLlm({ path: { tunedLLMId: tunedLlm.id } });
      await deletePodcast({ path: { podcastId: podcast.id } });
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
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    // close app
    await app.close();
  });

  it("List podcasts", async () => {
    // 获取 podcast 列表 无characterId过滤（用户范围内的播客）
    let listPodcastResp = await request(app.getHttpServer())
      .get("/podcasts")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const userScopePodcasts = listPodcastResp.body;
    expect(userScopePodcasts).toBeDefined();
    expect(Array.isArray(userScopePodcasts)).toBe(true);

    // 获取 podcast 列表 characterId=character.id过滤（特定角色的播客）
    listPodcastResp = await request(app.getHttpServer())
      .get(`/podcasts?characterId=${character.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const characterScopePodcasts = listPodcastResp.body;
    expect(characterScopePodcasts).toBeDefined();
    expect(characterScopePodcasts.length).toBe(1);
  });

  it("Get podcasts", async () => {
    // 获取播客(成功)
    const podcastResp = await request(app.getHttpServer())
      .get(`/podcasts/${podcast.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const podcastFounded = podcastResp.body;
    expect(podcastFounded).toBeDefined();
    expect(JSON.stringify(podcastFounded)).toMatch(JSON.stringify(podcast));
  });

  it("Play podcast", async () => {
    const virtualDeviceResp = await createVirtualDevice({
      body: { uid: user.id },
    });
    const virtualDevice = virtualDeviceResp.data;
    const playPodcastResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send({ id: podcast.id, chatMode: VirtualDeviceChatMode.PODCAST, })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(playPodcastResp.body).toBeDefined();
    expect(playPodcastResp.body.podcastId).toBe(podcast.id);
    expect(playPodcastResp.body.podId).toBeNull();

    const virtualDeviceFoundedResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    const virtualDeviceFounded = virtualDeviceFoundedResp.body;
    expect(virtualDeviceFounded.podcastId).toBe(podcast.id);
    expect(virtualDeviceFounded.podId).toBeNull();
  });
});

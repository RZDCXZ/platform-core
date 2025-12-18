import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  AccessPolicy,
  bindDevice,
  createAccessPolicy,
  createAlbum,
  createCharacter,
  createVirtualDevice,
  deleteAccessPolicy,
  deleteAlbum,
  deleteCharacter,
  deleteVirtualDevice,
  VirtualDevice,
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

import { AlbumModule } from "src/album/album.module";
import { PalAppAlbum } from "src/album/entities/album.entity";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { CharacterTypeEnum, GenderEnum, PalAppCharacter } from "src/character";
import { settings } from "src/config";
import { SerialNumber } from "src/device";
import { PalAppUser } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import { generateSn } from "./factory/device";
import { mockUser } from "./factory/user";

describe("Album (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let album: PalAppAlbum;
  let character: PalAppCharacter;
  let virtualDevice: VirtualDevice;
  let accessPolicy1: AccessPolicy;
  let accessPolicy2: AccessPolicy;
  let accessPolicy3: AccessPolicy;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-album-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        AlbumModule,
        VirtualDeviceModule,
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

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    // 创建 album
    const albumResp = await createAlbum({
      body: {
        title: faker.lorem.sentence(),
        description: faker.lorem.paragraph(),
        bgColor: "#FFFFE0",
        albumAssets: {
          cover: {
            image: {
              url: faker.image.url(),
            },
          },
        },
      },
    });
    album = PalAppAlbum.transToInstance(albumResp.data);

    // 创建 character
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

    // 创建虚拟设备
    const virtualDeviceResp = await createVirtualDevice({
      body: {
        uid: user.id,
      },
    });
    virtualDevice = virtualDeviceResp.data;
    // 创建 gear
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
    // 绑定设备到虚拟设备
    await bindDevice({
      path: {
        virtualDeviceId: virtualDevice.id,
      },
      body: {
        eid: device.eid,
      },
    });

    // 创建访问策略1：用户范围的 album
    let accessPolicyResp = await createAccessPolicy({
      body: {
        scope: userMocked.namespace.key,
        scopeLevel: "USER_SCOPE",
        resourceType: "ALBUM",
        resource: album.id,
        displayOrder: 1,
      },
    });
    accessPolicy1 = accessPolicyResp.data;

    // 创建访问策略2：角色范围的 album
    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: character.id,
        scopeLevel: "CHARACTER",
        resourceType: "ALBUM",
        resource: album.id,
        displayOrder: 2,
      },
    });
    accessPolicy2 = accessPolicyResp.data;

    // 创建访问策略3：设备系列范围的 album
    const series = SerialNumber.decodeSn(device.sn).model.toString();
    accessPolicyResp = await createAccessPolicy({
      body: {
        scope: series,
        scopeLevel: "DEVICE_SERIES_CODE",
        resourceType: "ALBUM",
        resource: album.id,
        displayOrder: 3,
      },
    });
    accessPolicy3 = accessPolicyResp.data;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteAlbum({ path: { albumId: album.id } });
      await deleteCharacter({ path: { characterId: character.id } });
      await deleteVirtualDevice({
        path: { virtualDeviceId: virtualDevice.id },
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

  describe("listAlbums", () => {
    it("should list albums in user scope without filters", async () => {
      // 获取 album 列表，无过滤条件（用户范围内的专辑）
      const listAlbumResp = await request(app.getHttpServer())
        .get("/albums")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const userScopeAlbums = listAlbumResp.body;
      expect(userScopeAlbums).toBeDefined();
      expect(Array.isArray(userScopeAlbums)).toBe(true);
      expect(userScopeAlbums.length).toBeGreaterThanOrEqual(1);

      // 验证返回的 album 包含预期的字段
      const albumItem = userScopeAlbums[0];
      expect(albumItem).toHaveProperty("id");
      expect(albumItem).toHaveProperty("title");
      expect(albumItem).toHaveProperty("description");
    });

    it("should list albums filtered by characterId", async () => {
      // 获取 album 列表，使用 characterId 过滤（特定角色的专辑）
      const listAlbumResp = await request(app.getHttpServer())
        .get(`/albums?characterId=${character.id}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const characterScopeAlbums = listAlbumResp.body;
      expect(characterScopeAlbums).toBeDefined();
      expect(Array.isArray(characterScopeAlbums)).toBe(true);
      expect(characterScopeAlbums.length).toBe(1);
      expect(characterScopeAlbums[0].id).toBe(album.id);
    });

    it("should list albums filtered by virtualDeviceId", async () => {
      // 获取 album 列表，使用 virtualDeviceId 过滤（基于设备系列代码的专辑）
      const listAlbumResp = await request(app.getHttpServer())
        .get(`/albums?virtualDeviceId=${virtualDevice.id}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const deviceScopeAlbums = listAlbumResp.body;
      expect(deviceScopeAlbums).toBeDefined();
      expect(Array.isArray(deviceScopeAlbums)).toBe(true);
      expect(deviceScopeAlbums.length).toBeGreaterThanOrEqual(1);
    });

    it("should return correct X-Total-Count header", async () => {
      // 验证响应头中包含正确的总数
      const listAlbumResp = await request(app.getHttpServer())
        .get("/albums")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(listAlbumResp.headers["x-total-count"]).toBeDefined();
      const totalCount = parseInt(listAlbumResp.headers["x-total-count"]);
      expect(totalCount).toBeGreaterThanOrEqual(1);
      expect(listAlbumResp.body.length).toBeLessThanOrEqual(totalCount);
    });

    it("should support pagination with _limit and _offset", async () => {
      // 测试分页功能
      const listAlbumResp = await request(app.getHttpServer())
        .get("/albums?_limit=1&_offset=0")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const albums = listAlbumResp.body;
      expect(albums).toBeDefined();
      expect(Array.isArray(albums)).toBe(true);
      expect(albums.length).toBeLessThanOrEqual(1);
    });

    it("should return empty array when characterId has no albums", async () => {
      // 创建一个新角色，没有关联任何 album
      const newCharacterResp = await createCharacter({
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
          name: faker.person.fullName(),
          parameter: "",
          portraitPhotoUrl: faker.image.url(),
          prompt: faker.lorem.sentence(),
          story: faker.lorem.sentence(),
        },
      });
      const newCharacter = newCharacterResp.data;

      const listAlbumResp = await request(app.getHttpServer())
        .get(`/albums?characterId=${newCharacter.id}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const albums = listAlbumResp.body;
      expect(albums).toBeDefined();
      expect(Array.isArray(albums)).toBe(true);
      expect(albums.length).toBe(0);

      // 清理新创建的角色
      await deleteCharacter({ path: { characterId: newCharacter.id } });
    });
  });

  it("Get album by id", async () => {
    // 获取专辑详情（成功）
    const albumResp = await request(app.getHttpServer())
      .get(`/albums/${album.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const albumFounded = albumResp.body;
    expect(albumFounded).toBeDefined();
    expect(albumFounded.id).toBe(album.id);
    expect(albumFounded.title).toBe(album.title);
  });
});

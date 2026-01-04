/**
 * 虚拟设备 E2E 测试
 *
 * 本测试套件全面覆盖虚拟设备功能测试，包括：
 * 1. 基本 CRUD 操作（创建、查询、更新、删除）
 * 2. 访问控制和权限验证
 * 3. 基于访问策略的字段级权限控制
 * 4. 角色-资源关系管理
 * 5. 聊天模式切换功能
 *
 * 测试按逻辑分组组织，便于维护和阅读。
 */

import { faker } from "@faker-js/faker";
import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  bindDevice,
  createAccessPolicy,
  createAchievementProgress,
  createAlbum,
  createCharacter,
  createChatTopic,
  createPodcast,
  createReport,
  createVoice,
  deleteAccessPolicy,
  getVirtualDevice as getVirtualDeviceFromPal,
  ResourceType,
} from "@haivivi/pal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { CharacterType } from "@repo/shared-module/character/entities/enums";
import { Types } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { SerialNumber } from "src/device";
import { PodModule } from "src/pod";
import { PalAppUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule } from "src/virtual-device";

import { generateSn } from "./factory/device";
import { mockUser } from "./factory/user";

interface HttpClient {
  get: (path: string) => request.Test;
  post: (path: string, data?: any) => request.Test;
  patch: (path: string, data?: any) => request.Test;
  delete: (path: string) => request.Test;
}

// 测试辅助函数
const createHttpRequest = (
  app: INestApplication,
  token: string,
): HttpClient => {
  return {
    get: (path: string) =>
      request(app.getHttpServer())
        .get(path)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json"),

    post: (path: string, data?: any) =>
      request(app.getHttpServer())
        .post(path)
        .send(data)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json"),

    patch: (path: string, data?: any) =>
      request(app.getHttpServer())
        .patch(path)
        .send(data)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json"),

    delete: (path: string) =>
      request(app.getHttpServer())
        .delete(path)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json"),
  };
};

const createAccessPolicyHelper = async (
  scopeId: string,
  resourceType: ResourceType,
  resourceId: string,
) => {
  return createAccessPolicy({
    body: {
      scopeLevel: "CHARACTER",
      scope: scopeId,
      resourceType,
      resource: resourceId,
      displayOrder: 1,
    },
  });
};

describe("虚拟设备 E2E 测试", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let httpClient: ReturnType<typeof createHttpRequest>;
  let otherHttpClient: ReturnType<typeof createHttpRequest>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AuthModule, AuthClientModule, VirtualDeviceModule, PodModule],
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
  });

  beforeEach(async () => {
    // 创建测试用户
    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    const otherUserMocked = await mockUser(true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;

    // 创建 HTTP 客户端
    httpClient = createHttpRequest(app, token);
    otherHttpClient = createHttpRequest(app, otherToken);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
    } catch (error) {
      console.error("清理测试用户时出错:", error);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  describe("基本 CRUD 操作", () => {
    // 禁用字段权限检查
    beforeAll(() => {
      settings.virtualDeviceCheck.enabled = false;
    });

    it("应该处理完整的虚拟设备生命周期", async () => {
      // 创建虚拟设备
      const createPayload = {
        uid: user.id,
        digitalId: faker.string.uuid(),
      };

      const createResp = await httpClient
        .post("/virtual-devices", createPayload)
        .expect(201);

      const virtualDevice = createResp.body;
      expect(virtualDevice).toBeDefined();
      expect(virtualDevice.uid).toBe(user.id);
      expect(virtualDevice.digitalId).toBeDefined();

      // 获取虚拟设备列表
      const listResp = await httpClient.get("/virtual-devices").expect(200);

      const deviceList = listResp.body;
      expect(deviceList).toBeDefined();
      expect(deviceList).toHaveLength(1);
      expect(deviceList[0].id).toBe(virtualDevice.id);

      // 获取虚拟设备详情（作为所有者）
      const getResp = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}`)
        .expect(200);

      const deviceDetails = getResp.body;
      expect(deviceDetails).toBeDefined();
      expect(deviceDetails.id).toBe(virtualDevice.id);

      // 更新虚拟设备
      const updatePayload = { name: faker.person.firstName() };
      await httpClient
        .patch(`/virtual-devices/${virtualDevice.id}`, updatePayload)
        .expect(200);

      // 删除虚拟设备
      await httpClient
        .delete(`/virtual-devices/${virtualDevice.id}`)
        .expect(204);
    });

    it("应该强制执行适当的访问控制", async () => {
      // 作为主用户创建虚拟设备
      const createResp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          digitalId: faker.string.uuid(),
        })
        .expect(201);

      const virtualDevice = createResp.body;

      // 其他用户不应该能够访问
      await otherHttpClient
        .get(`/virtual-devices/${virtualDevice.id}`)
        .expect(403);

      // 其他用户不应该能够更新（使用正确的名称字段）
      await otherHttpClient
        .patch(`/virtual-devices/${virtualDevice.id}`, {
          name: faker.person.firstName(),
        })
        .expect(403);

      // 其他用户不应该能够删除
      await otherHttpClient
        .delete(`/virtual-devices/${virtualDevice.id}`)
        .expect(403);

      // 清理 - 所有者可以删除
      await httpClient
        .delete(`/virtual-devices/${virtualDevice.id}`)
        .expect(204);
    });
  });

  describe("字段权限控制", () => {
    let testResources: {
      voice: any;
      chatTopic: any;
      podcast: any;
      album: any;
      character: any;
      virtualDevice: any;
      deviceSn: string;
    };

    // 字段权限测试的辅助函数
    const getVirtualDevice = async (virtualDeviceId: string) => {
      const response = await httpClient
        .get(`/virtual-devices/${virtualDeviceId}`)
        .expect(200);
      return response.body;
    };

    const changeChatMode = async (
      virtualDeviceId: string,
      chatMode: string,
      id: string,
    ) => {
      const response = await httpClient
        .post(`/virtual-devices/${virtualDeviceId}/@changeChatMode`, {
          chatMode,
          id,
        })
        .expect(200);
      return response.body;
    };

    const createTestResources = async () => {
      const [chatTopicResp, voiceResp, podcastResp, albumResp, characterResp] =
        await Promise.all([
          createChatTopic({ body: { title: "Test Topic" } }),
          createVoice({ body: { name: "Test Voice" } }),
          createPodcast({ body: { title: "Test Podcast" } }),
          createAlbum({ body: { title: "Test Album" } }),
          createCharacter({
            body: { name: "Test Character", type: CharacterType.IP },
          }),
        ]);

      const resources = {
        chatTopic: chatTopicResp.data,
        voice: voiceResp.data,
        podcast: podcastResp.data,
        album: albumResp.data,
        character: characterResp.data,
      };

      // 创建包含资源 ID 的虚拟设备
      const createResp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: resources.character.id,
          voiceId: resources.voice.id,
        })
        .expect(201);

      const virtualDevice = createResp.body;

      // 创建 gear 并绑定设备
      const deviceSn = generateSn();
      const device = {
        eid: faker.string.uuid(),
        sn: deviceSn,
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

      return {
        ...resources,
        virtualDevice,
        deviceSn,
      };
    };

    beforeEach(async () => {
      testResources = await createTestResources();
    });

    // 开启字段权限检查，但关闭缓存
    beforeAll(() => {
      settings.virtualDeviceCheck.useCache = false;
      settings.virtualDeviceCheck.enabled = true;
    });

    it("应该在没有访问策略时隐藏字段", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 验证创建时字段已被隐藏
      expect(virtualDevice.voiceId).toBeUndefined();
      expect(virtualDevice.characterId).toBe(character.id);

      // 通过 PAL SDK 验证数据库层面字段真实存在
      const vdFromPal = await getVirtualDeviceFromPal({
        path: { searchCriteria: virtualDevice.id },
      });
      expect(vdFromPal.data.voiceId).toBe(voice.id);
      expect(vdFromPal.data.characterId).toBe(character.id);

      // 通过 API 查询验证字段不可见
      const vdFromAPI = await getVirtualDevice(virtualDevice.id);
      expect(vdFromAPI.voiceId).toBeUndefined();
      expect(vdFromAPI.characterId).toBe(character.id);
    });

    it("应该在存在访问策略时显示声音字段", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 使用辅助函数创建声音访问策略
      const voiceAcp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 验证字段现在可见
      const vdWithVoice = await getVirtualDevice(virtualDevice.id);
      expect(vdWithVoice.voiceId).toBe(voice.id);
      expect(vdWithVoice.characterId).toBe(character.id);

      // 删除访问策略并验证字段再次隐藏
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
      const vdWithoutVoice = await getVirtualDevice(virtualDevice.id);
      expect(vdWithoutVoice.voiceId).toBeUndefined();
    });

    it("应该处理聊天主题字段权限", async () => {
      const { virtualDevice, chatTopic, character } = testResources;

      // 使用辅助函数创建聊天主题访问策略
      const chatTopicAcp = await createAccessPolicyHelper(
        character.id,
        "CHAT_TOPIC",
        chatTopic.id,
      );

      // 切换聊天模式并验证字段可见性
      const vdChanged = await changeChatMode(
        virtualDevice.id,
        "CHAT_TOPIC",
        chatTopic.id,
      );
      expect(vdChanged.chatTopicId).toBe(chatTopic.id);
      expect(vdChanged.voiceId).toBeUndefined();

      // 删除访问策略并验证字段隐藏
      await deleteAccessPolicy({
        path: { accessPolicyId: chatTopicAcp.data.id },
      });
      const vdWithoutChatTopic = await getVirtualDevice(virtualDevice.id);
      expect(vdWithoutChatTopic.chatTopicId).toBeUndefined();
    });

    it("应该处理播客字段权限", async () => {
      const { virtualDevice, podcast, character } = testResources;

      // 使用辅助函数创建播客访问策略
      const podcastAcp = await createAccessPolicyHelper(
        character.id,
        "PODCAST",
        podcast.id,
      );

      // 切换到播客模式并验证字段可见性
      const vdChanged = await changeChatMode(
        virtualDevice.id,
        "PODCAST",
        podcast.id,
      );
      expect(vdChanged.podcastId).toBe(podcast.id);
      expect(vdChanged.voiceId).toBeUndefined();
      // 模式切换后，chatTopicId 变为 null 并在权限检查期间保留
      expect(vdChanged.chatTopicId).toBeNull();

      // 删除访问策略并验证字段隐藏
      await deleteAccessPolicy({
        path: { accessPolicyId: podcastAcp.data.id },
      });
      const vdWithoutPodcast = await getVirtualDevice(virtualDevice.id);
      expect(vdWithoutPodcast.podcastId).toBeUndefined();
      expect(vdWithoutPodcast.chatTopicId).toBeNull();
    });

    it("应该处理专辑字段权限", async () => {
      const { virtualDevice, album, character, voice } = testResources;

      // 使用辅助函数创建专辑访问策略
      const albumAcp = await createAccessPolicyHelper(
        character.id,
        "ALBUM",
        album.id,
      );

      // 切换到专辑模式并验证字段可见性
      const vdChanged = await changeChatMode(
        virtualDevice.id,
        "ALBUM",
        album.id,
      );
      expect(vdChanged.playlistId).toBeDefined();
      expect(vdChanged.playlistId).not.toBeNull();
      expect(vdChanged.voiceId).toBeUndefined();
      expect(vdChanged.chatTopicId).toBeNull();

      // 验证播放列表中的虚拟设备字段权限
      const playlistResp = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/playlist`)
        .expect(200);
      const playlist = playlistResp.body;
      expect(playlist).toBeDefined();
      expect(playlist.virtualDevice).toBeDefined();
      expect(playlist.virtualDevice.id).toBe(virtualDevice.id);
      expect(playlist.virtualDevice.voiceId).toBeUndefined();

      // 创建声音访问策略，确认播放列表中的虚拟设备字段权限
      await createAccessPolicyHelper(character.id, "VOICE", voice.id);
      const playlistResp2 = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/playlist`)
        .expect(200);
      const playlist2 = playlistResp2.body;
      expect(playlist2).toBeDefined();
      expect(playlist2.virtualDevice).toBeDefined();
      expect(playlist2.virtualDevice.id).toBe(virtualDevice.id);
      expect(playlist2.virtualDevice.voiceId).toBe(voice.id);

      // 删除访问策略并验证字段隐藏
      await deleteAccessPolicy({ path: { accessPolicyId: albumAcp.data.id } });
      const vdWithoutAlbum = await getVirtualDevice(virtualDevice.id);
      expect(vdWithoutAlbum.playlistId).toBeUndefined();
    });

    it("应该处理角色切换和权限继承", async () => {
      const { virtualDevice, album, voice } = testResources;

      // 创建具有专辑访问策略的新角色
      const newCharacterResp = await createCharacter({
        body: { name: "Test Character 2", type: CharacterType.IP },
      });
      const newCharacter = newCharacterResp.data;

      await createAccessPolicyHelper(newCharacter.id, "ALBUM", album.id);

      // 更新虚拟设备角色
      const updateResp = await httpClient
        .patch(`/virtual-devices/${virtualDevice.id}`, {
          characterId: newCharacter.id,
        })
        .expect(200);

      const vdUpdated = updateResp.body;
      expect(vdUpdated.characterId).toBe(newCharacter.id);
      // 为新角色添加声音访问策略
      const voiceAcp = await createAccessPolicyHelper(
        newCharacter.id,
        "VOICE",
        voice.id,
      );

      // 验证声音字段现在可见
      const vdWithVoice = await getVirtualDevice(virtualDevice.id);
      expect(vdWithVoice.voiceId).toBe(voice.id);
      expect(vdWithVoice.playlistId).toBeDefined();
      expect(vdWithVoice.characterId).toBe(newCharacter.id);

      // 删除声音访问策略
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });

      const vdWithoutVoice = await getVirtualDevice(virtualDevice.id);
      expect(vdWithoutVoice.voiceId).toBeUndefined();
      expect(vdWithoutVoice.playlistId).toBeDefined();
    });

    it("应该正确处理跨角色权限", async () => {
      const { character, voice } = testResources;

      // 使用辅助函数为原始角色创建声音访问策略
      await createAccessPolicyHelper(character.id, "VOICE", voice.id);

      // 使用原始角色创建新的虚拟设备
      const createResp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: character.id,
          voiceId: voice.id,
        })
        .expect(201);

      const virtualDevice2 = createResp.body;
      expect(virtualDevice2.voiceId).toBe(voice.id);
      expect(virtualDevice2.characterId).toBe(character.id);
    });

    it("应该处理虚拟设备列表中的字段权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 获取虚拟设备列表，验证没有访问策略时字段应该被隐藏
      const listResp = await httpClient.get("/virtual-devices").expect(200);

      const deviceList = listResp.body;
      expect(deviceList).toBeDefined();
      expect(deviceList).toHaveLength(1);
      expect(deviceList[0].id).toBe(virtualDevice.id);
      // 关键测试：没有访问策略时，voiceId 字段应该被隐藏
      expect(deviceList[0].voiceId).toBeUndefined();
      expect(deviceList[0].characterId).toBe(character.id);

      // 创建访问策略
      const voiceAcp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 再次获取虚拟设备列表，验证字段现在可见
      const listResp2 = await httpClient.get("/virtual-devices").expect(200);

      const deviceList2 = listResp2.body;
      expect(deviceList2).toBeDefined();
      expect(deviceList2).toHaveLength(1);
      expect(deviceList2[0].id).toBe(virtualDevice.id);
      // 有访问策略时，voiceId 字段应该可见
      expect(deviceList2[0].voiceId).toBe(voice.id);
      expect(deviceList2[0].characterId).toBe(character.id);

      // 清理访问策略
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该处理成就进度上的虚拟设备字段权限", async () => {
      const { virtualDevice, voice, character } = testResources;
      // 创建成就进度
      const achievementProgressResp = await createAchievementProgress({
        body: {
          uid: user.id,
          virtualDeviceId: virtualDevice.id,
          achievementId: new Types.ObjectId().toString(),
          achievementTypeId: new Types.ObjectId().toString(),
          progress: 50,
          status: "FINISHED",
        },
      });
      const achievementProgress = achievementProgressResp.data;
      // 查询成就进度并验证虚拟设备字段权限
      const resp = await httpClient
        .get(
          `/virtual-devices/${virtualDevice.id}/achievements/${achievementProgress.id}`,
        )
        .expect(200);
      const achievementProgressFromApi = resp.body;
      expect(achievementProgressFromApi.virtualDevice).toBeDefined();
      expect(achievementProgressFromApi.virtualDevice.voiceId).toBeUndefined();

      // 创建访问策略
      await createAccessPolicyHelper(character.id, "VOICE", voice.id);

      // 重新查询成就进度并验证虚拟设备字段权限
      const resp2 = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/achievements`)
        .expect(200);
      const achievementProgressFromApi2 = resp2.body;
      expect(achievementProgressFromApi2[0].id).toBe(achievementProgress.id);
      expect(achievementProgressFromApi2[0].virtualDevice).toBeDefined();
      expect(achievementProgressFromApi2[0].virtualDevice.voiceId).toBe(
        voice.id,
      );
    });

    it("应该处理报告上的虚拟设备字段权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 创建报告
      const reportResp = await createReport({
        body: {
          title: "Test Report",
          subtitle: "Test Subtitle",
          virtualDeviceId: virtualDevice.id,
          status: "RELEASED",
          startAt: faker.date.past(),
        },
      });
      const report = reportResp.data;

      // 创建访问策略
      const accessPolicyResp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 查询虚拟设备报告并验证字段权限
      const resp = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/reports`)
        .expect(200);
      const reportsFromApi = resp.body;
      expect(reportsFromApi).toBeDefined();
      expect(reportsFromApi[0].id).toBe(report.id);
      expect(reportsFromApi[0].virtualDevice).toBeDefined();
      expect(reportsFromApi[0].virtualDevice.voiceId).toBe(voice.id);

      // 删除访问策略
      await deleteAccessPolicy({
        path: { accessPolicyId: accessPolicyResp.data.id },
      });

      // 重新查询虚拟设备报告并验证字段权限
      const resp2 = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/reports/${report.id}`)
        .expect(200);
      const reportsFromApi2 = resp2.body;
      expect(reportsFromApi2).toBeDefined();
      expect(reportsFromApi2).toBeDefined();
      expect(reportsFromApi2.id).toBe(report.id);
      expect(reportsFromApi2.virtualDevice).toBeDefined();
      expect(reportsFromApi2.virtualDevice.voiceId).toBeUndefined();
    });

    it("应该处理泡泡屋上的虚拟设备字段权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 创建泡泡屋
      const createPodResp = await httpClient
        .post(`/virtual-devices/${virtualDevice.id}/pods`, {
          title: "Test Pod",
          type: "CHAT",
          settings: {
            requireApproval: false,
          },
        })
        .expect(201);
      const pod = createPodResp.body;
      expect(pod).toBeDefined();
      expect(pod.owner.id).toBe(virtualDevice.id);
      expect(pod.owner.voiceId).toBeUndefined();
      expect(pod.me).toBeDefined();
      expect(pod.me.virtualDevice.id).toBe(virtualDevice.id);
      expect(pod.me.virtualDevice.voiceId).toBeUndefined();

      // 创建访问策略
      const accessPolicyResp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 重新查询泡泡屋并验证虚拟设备字段权限
      const resp = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}`)
        .expect(200);
      const podFromApi = resp.body;
      expect(podFromApi).toBeDefined();
      expect(podFromApi.owner.id).toBe(virtualDevice.id);
      expect(podFromApi.owner.voiceId).toBe(voice.id);
      expect(podFromApi.me).toBeDefined();
      expect(podFromApi.me.virtualDevice.id).toBe(virtualDevice.id);
      expect(podFromApi.me.virtualDevice.voiceId).toBe(voice.id);

      // 查询泡泡屋成员并验证虚拟设备字段权限
      const membersResp = await httpClient
        .get(
          `/virtual-devices/${virtualDevice.id}/pods/${pod.id}/members/${podFromApi.me.id}`,
        )
        .expect(200);
      const memberFromApi = membersResp.body;
      expect(memberFromApi).toBeDefined();
      expect(memberFromApi.virtualDevice).toBeDefined();
      expect(memberFromApi.virtualDevice.id).toBe(virtualDevice.id);
      expect(memberFromApi.virtualDevice.voiceId).toBe(voice.id);

      // 删除访问策略
      await deleteAccessPolicy({
        path: { accessPolicyId: accessPolicyResp.data.id },
      });

      // 重新查询泡泡屋并验证虚拟设备字段权限
      const resp2 = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/pods`)
        .expect(200);
      const podFromApi2 = resp2.body;
      expect(podFromApi2).toBeDefined();
      expect(podFromApi2).toHaveLength(1);
      expect(podFromApi2[0].owner.id).toBe(virtualDevice.id);
      expect(podFromApi2[0].owner.voiceId).toBeUndefined();
      expect(podFromApi2[0].me).toBeDefined();
      expect(podFromApi2[0].me.virtualDevice.id).toBe(virtualDevice.id);
      expect(podFromApi2[0].me.virtualDevice.voiceId).toBeUndefined();

      // 查询泡泡屋成员并验证虚拟设备字段权限
      const membersResp2 = await httpClient
        .get(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}/members`)
        .expect(200);
      const memberFromApi2 = membersResp2.body;
      expect(memberFromApi2).toBeDefined();
      expect(memberFromApi2).toHaveLength(1);
      expect(memberFromApi2[0].virtualDevice).toBeDefined();
      expect(memberFromApi2[0].virtualDevice.id).toBe(virtualDevice.id);
      expect(memberFromApi2[0].virtualDevice.voiceId).toBeUndefined();
    });
  });

  describe("权限缓存功能", () => {
    let testResources: {
      voice: any;
      character: any;
      virtualDevice: any;
      deviceSn: string;
      gear: any;
    };
    let redisClient: any;

    const getVirtualDevice = async (virtualDeviceId: string) => {
      const response = await httpClient
        .get(`/virtual-devices/${virtualDeviceId}`)
        .expect(200);
      return response.body;
    };

    const createTestResources = async () => {
      const [voiceResp, characterResp] = await Promise.all([
        createVoice({ body: { name: "Cache Test Voice" } }),
        createCharacter({
          body: { name: "Cache Test Character", type: CharacterType.IP },
        }),
      ]);

      const resources = {
        voice: voiceResp.data,
        character: characterResp.data,
      };

      // 创建包含资源 ID 的虚拟设备（只包含 characterId 和 voiceId，与参考测试一致）
      const createResp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: resources.character.id,
          voiceId: resources.voice.id,
        })
        .expect(201);

      const virtualDevice = createResp.body;

      // 创建 gear 并绑定设备
      const deviceSn = generateSn();
      const device = {
        eid: faker.string.uuid(),
        sn: deviceSn,
      };
      const gearResp = await createProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
        },
        body: {
          eid: device.eid,
          sn: device.sn,
        },
      });
      const gear = gearResp.data;
      // 绑定设备到虚拟设备
      await bindDevice({
        path: {
          virtualDeviceId: virtualDevice.id,
        },
        body: {
          eid: device.eid,
        },
      });

      return {
        ...resources,
        virtualDevice,
        deviceSn,
        gear,
      };
    };

    beforeEach(async () => {
      testResources = await createTestResources();
      // 获取Redis客户端
      redisClient = app.get("REDIS_CLIENT");
    });

    afterEach(async () => {
      // 清理缓存
      if (redisClient) {
        const cacheKey = `vd_permissions:${testResources.character.id}`;
        await redisClient.del(cacheKey);
      }
    });

    // 启用字段权限检查和缓存
    beforeAll(() => {
      settings.virtualDeviceCheck.enabled = true;
      settings.virtualDeviceCheck.useCache = true;
    });

    it("应该在无缓存时正常工作", async () => {
      // 确保缓存为空
      const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${testResources.character.id}`;
      await redisClient.del(cacheKey);

      // 获取虚拟设备 - 应该调用API（没有权限策略）
      const device = await getVirtualDevice(testResources.virtualDevice.id);

      // 没有访问策略时，voiceId 字段应该被隐藏
      expect(device.voiceId).toBeUndefined();
      expect(device.characterId).toBe(testResources.character.id);
    });

    it("应该在有缓存时使用缓存数据", async () => {
      // 手动设置缓存
      const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${testResources.character.id}`;
      const cachedPermissions = [`VOICE:${testResources.voice.id}`];
      await redisClient.set(cacheKey, JSON.stringify(cachedPermissions));

      // 获取虚拟设备 - 应该使用缓存
      const device = await getVirtualDevice(testResources.virtualDevice.id);

      // 缓存中有权限的字段应该显示
      expect(device.voiceId).toBe(testResources.voice.id);
      expect(device.characterId).toBe(testResources.character.id);
    });

    it("应该在缓存为空数组时隐藏所有字段", async () => {
      // 设置空的权限缓存
      const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${testResources.character.id}`;
      await redisClient.set(cacheKey, JSON.stringify([]));

      // 获取虚拟设备
      const device = await getVirtualDevice(testResources.virtualDevice.id);

      // 没有权限时，voiceId 字段应该被隐藏
      expect(device.voiceId).toBeUndefined();
      expect(device.characterId).toBe(testResources.character.id);
    });

    it("应该在缓存数据格式错误时回退到API调用", async () => {
      // 设置格式错误的缓存数据
      const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${testResources.character.id}`;
      await redisClient.set(cacheKey, "invalid-json");

      // 创建一个权限策略，以便API调用有数据返回
      const voiceAcp = await createAccessPolicyHelper(
        testResources.character.id,
        "VOICE",
        testResources.voice.id,
      );

      // 获取虚拟设备 - 缓存解析失败后，权限系统会调用 API 查询
      const device = await getVirtualDevice(testResources.virtualDevice.id);

      // 由于缓存解析失败，权限系统权限系统会调用 API 查询，所以字段展示
      expect(device.voiceId).toBe(testResources.voice.id);
      expect(device.characterId).toBe(testResources.character.id);

      // 清理访问策略
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该在批量查询时正确使用缓存", async () => {
      // 创建另一个角色和虚拟设备
      const characterResp2 = await createCharacter({
        body: { name: "Cache Test Character 2", type: CharacterType.IP },
      });
      const voiceResp2 = await createVoice({
        body: { name: "Cache Test Voice 2" },
      });

      const createResp2 = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: characterResp2.data.id,
          voiceId: voiceResp2.data.id,
        })
        .expect(201);

      // 为第一个角色设置缓存
      const cacheKey1 = `${settings.virtualDeviceCheck.cacheKeys.character}${testResources.character.id}`;
      await redisClient.set(
        cacheKey1,
        JSON.stringify([`VOICE:${testResources.voice.id}`]),
      );

      // 为第二个角色设置缓存
      const cacheKey2 = `${settings.virtualDeviceCheck.cacheKeys.character}${characterResp2.data.id}`;
      await redisClient.set(
        cacheKey2,
        JSON.stringify([`VOICE:${voiceResp2.data.id}`]),
      );

      // 获取虚拟设备列表
      const listResp = await httpClient
        .get(`/virtual-devices?uid=${user.id}`)
        .expect(200);
      const devices = listResp.body;

      // 查找测试设备
      const device1 = devices.find(
        (d: any) => d.id === testResources.virtualDevice.id,
      );
      const device2 = devices.find((d: any) => d.id === createResp2.body.id);

      // 验证缓存是否正确应用
      expect(device1.voiceId).toBe(testResources.voice.id);
      expect(device1.characterId).toBe(testResources.character.id);
      expect(device2.voiceId).toBe(voiceResp2.data.id);
      expect(device2.characterId).toBe(characterResp2.data.id);
    });
  });

  describe("多 Scope 权限检查", () => {
    let testResources: {
      voice: any;
      character: any;
      virtualDevice: any;
      deviceSn: string;
      gear: any;
    };

    const getVirtualDevice = async (virtualDeviceId: string) => {
      const response = await httpClient
        .get(`/virtual-devices/${virtualDeviceId}`)
        .expect(200);
      return response.body;
    };

    const createTestResources = async () => {
      const [voiceResp, characterResp] = await Promise.all([
        createVoice({ body: { name: "Multi-Scope Test Voice" } }),
        createCharacter({
          body: { name: "Multi-Scope Test Character", type: CharacterType.IP },
        }),
      ]);

      const resources = {
        voice: voiceResp.data,
        character: characterResp.data,
      };

      // 生成一个有效的设备序列号
      const sn = SerialNumber.generate(
        {
          manufacturer: 1,
          week: 1,
          year: 2024,
          model: 100,
          salesChannel: 1,
        },
        1,
      )[0];

      // 创建包含 characterId、voiceId 的虚拟设备
      const createResp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: resources.character.id,
          voiceId: resources.voice.id,
        })
        .expect(201);

      const virtualDevice = createResp.body;

      // 创建 gear 并绑定设备
      const deviceSn = sn.crockfordString;
      const device = {
        eid: faker.string.uuid(),
        sn: deviceSn,
      };
      const gearResp = await createProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
        },
        body: {
          eid: device.eid,
          sn: device.sn,
        },
      });
      const gear = gearResp.data;
      // 绑定设备到虚拟设备
      await bindDevice({
        path: {
          virtualDeviceId: virtualDevice.id,
        },
        body: {
          eid: device.eid,
        },
      });

      return {
        ...resources,
        virtualDevice,
        deviceSn,
        gear,
      };
    };

    beforeEach(async () => {
      testResources = await createTestResources();
    });

    // 启用字段权限检查，但关闭缓存
    beforeAll(() => {
      settings.virtualDeviceCheck.enabled = true;
      settings.virtualDeviceCheck.useCache = false;
    });

    it("应该支持 CHARACTER scope 权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await getVirtualDevice(virtualDevice.id);
      expect(vdBefore.voiceId).toBeUndefined();
      expect(vdBefore.characterId).toBe(character.id);

      // 为 CHARACTER scope 创建访问策略
      const voiceAcp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 有访问策略后，voiceId 应该可见
      const vdAfter = await getVirtualDevice(virtualDevice.id);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该支持 DEVICE_SERIES_CODE scope 权限", async () => {
      const { virtualDevice, voice, character, deviceSn } = testResources;

      // 从 deviceSn 解析出 model
      const snObj = SerialNumber.decodeSn(deviceSn);
      const seriesCode = snObj.model.toString();

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await getVirtualDevice(virtualDevice.id);
      expect(vdBefore.voiceId).toBeUndefined();

      // 为 DEVICE_SERIES_CODE scope 创建访问策略
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE_SERIES_CODE",
          scope: seriesCode,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 有访问策略后，voiceId 应该可见（通过设备系列码权限）
      const vdAfter = await getVirtualDevice(virtualDevice.id);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该支持 USER_SCOPE scope 权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 获取当前用户的 namespace（userScope）
      const userMocked = await mockUser(true);
      const userScope = userMocked.namespace.key;
      const userToken = userMocked.token!;
      const userHttpClient = createHttpRequest(app, userToken);

      // 为这个用户创建虚拟设备
      const createResp = await userHttpClient
        .post("/virtual-devices", {
          uid: userMocked.user.id,
          characterId: character.id,
          voiceId: voice.id,
        })
        .expect(201);

      const userVirtualDevice = createResp.body;

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await userHttpClient
        .get(`/virtual-devices/${userVirtualDevice.id}`)
        .expect(200);
      expect(vdBefore.body.voiceId).toBeUndefined();

      // 为 USER_SCOPE 创建访问策略
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "USER_SCOPE",
          scope: userScope,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 有访问策略后，voiceId 应该可见（通过用户 scope 权限）
      const vdAfter = await userHttpClient
        .get(`/virtual-devices/${userVirtualDevice.id}`)
        .expect(200);
      expect(vdAfter.body.voiceId).toBe(voice.id);
      expect(vdAfter.body.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
      await deleteUser({ path: { userId: userMocked.user.id } });
    });

    it("应该支持 USER scope 权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 获取当前用户的 ID
      const userId = user.id;

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await getVirtualDevice(virtualDevice.id);
      expect(vdBefore.voiceId).toBeUndefined();

      // 为 USER scope 创建访问策略（基于用户 ID）
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "USER",
          scope: userId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 有访问策略后，voiceId 应该可见（通过用户 ID 权限）
      const vdAfter = await getVirtualDevice(virtualDevice.id);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该支持 VIRTUAL_DEVICE scope 权限", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 获取虚拟设备 ID
      const virtualDeviceId = virtualDevice.id;

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await getVirtualDevice(virtualDeviceId);
      expect(vdBefore.voiceId).toBeUndefined();

      // 为 VIRTUAL_DEVICE scope 创建访问策略（基于虚拟设备 ID）
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "VIRTUAL_DEVICE",
          scope: virtualDeviceId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 有访问策略后，voiceId 应该可见（通过虚拟设备 ID 权限）
      const vdAfter = await getVirtualDevice(virtualDeviceId);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该支持 DEVICE scope 权限", async () => {
      const { virtualDevice, voice, character, gear } = testResources;

      // 获取设备 gearId
      const gearId = gear.id;

      // 重新查询虚拟设备以获取最新的 gearId
      const vdWithGear = await getVirtualDevice(virtualDevice.id);
      // 验证虚拟设备已经绑定设备
      expect(vdWithGear.gearId).toBe(gearId);

      // 初始状态：没有访问策略，voiceId 应该被隐藏
      const vdBefore = await getVirtualDevice(virtualDevice.id);
      expect(vdBefore.voiceId).toBeUndefined();

      // 为 DEVICE scope 创建访问策略（基于 gearId）
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE",
          scope: gearId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 有访问策略后，voiceId 应该可见（通过设备 gearId 权限）
      const vdAfter = await getVirtualDevice(virtualDevice.id);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该支持多个 scope 的 OR 逻辑（满足任一即可）", async () => {
      const { virtualDevice, voice, character, deviceSn } = testResources;

      // 从 deviceSn 解析出 model
      const snObj = SerialNumber.decodeSn(deviceSn);
      const seriesCode = snObj.model.toString();

      // 初始状态：没有任何访问策略
      const vdBefore = await getVirtualDevice(virtualDevice.id);
      expect(vdBefore.voiceId).toBeUndefined();

      // 只为 DEVICE_SERIES_CODE 创建访问策略（不为 CHARACTER 创建）
      const voiceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE_SERIES_CODE",
          scope: seriesCode,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 虽然 CHARACTER 没有权限，但 DEVICE_SERIES_CODE 有权限，所以 voiceId 应该可见
      const vdAfter = await getVirtualDevice(virtualDevice.id);
      expect(vdAfter.voiceId).toBe(voice.id);
      expect(vdAfter.characterId).toBe(character.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp.data.id } });
    });

    it("应该在批量查询时正确应用多 scope 权限", async () => {
      const { character, voice } = testResources;

      // 创建多个虚拟设备，使用不同的 model
      const sn1 = SerialNumber.generate(
        {
          manufacturer: 1,
          week: 1,
          year: 2024,
          model: 200,
          salesChannel: 1,
        },
        1,
      )[0];

      const sn2 = SerialNumber.generate(
        {
          manufacturer: 1,
          week: 1,
          year: 2024,
          model: 300,
          salesChannel: 1,
        },
        1,
      )[0];

      // 创建第一个虚拟设备
      const vd1Resp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: character.id,
          voiceId: voice.id,
        })
        .expect(201);
      const vd1 = vd1Resp.body;

      // 为第一个设备绑定硬件
      const gearDevice1 = {
        eid: faker.string.uuid(),
        sn: sn1.crockfordString,
      };
      await createProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
        },
        body: {
          eid: gearDevice1.eid,
          sn: gearDevice1.sn,
        },
      });
      await bindDevice({
        path: {
          virtualDeviceId: vd1.id,
        },
        body: {
          eid: gearDevice1.eid,
        },
      });

      // 创建第二个虚拟设备
      const vd2Resp = await httpClient
        .post("/virtual-devices", {
          uid: user.id,
          characterId: character.id,
          voiceId: voice.id,
        })
        .expect(201);
      const vd2 = vd2Resp.body;

      // 为第二个设备绑定硬件
      const gearDevice2 = {
        eid: faker.string.uuid(),
        sn: sn2.crockfordString,
      };
      await createProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
        },
        body: {
          eid: gearDevice2.eid,
          sn: gearDevice2.sn,
        },
      });
      await bindDevice({
        path: {
          virtualDeviceId: vd2.id,
        },
        body: {
          eid: gearDevice2.eid,
        },
      });

      // 为第一个设备的系列码创建访问策略
      const seriesCode1 = sn1.model.toString();
      const voiceAcp1 = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE_SERIES_CODE",
          scope: seriesCode1,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 为角色创建访问策略（会影响所有使用该角色的设备）
      const voiceAcp2 = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 批量查询虚拟设备列表
      const listResp = await httpClient
        .get(`/virtual-devices?uid=${user.id}`)
        .expect(200);
      const devices = listResp.body;

      // 找到测试设备
      const foundDevice1 = devices.find((d: any) => d.id === vd1.id);
      const foundDevice2 = devices.find((d: any) => d.id === vd2.id);

      // 两个设备都应该能看到 voiceId（vd1 通过设备系列码和角色，vd2 通过角色）
      expect(foundDevice1.voiceId).toBe(voice.id);
      expect(foundDevice2.voiceId).toBe(voice.id);

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp1.data.id } });
      await deleteAccessPolicy({ path: { accessPolicyId: voiceAcp2.data.id } });
    });

    it("应该为不同 scope 类型使用不同的缓存 key", async () => {
      const { virtualDevice, voice, character, deviceSn } = testResources;

      // 启用缓存
      settings.virtualDeviceCheck.useCache = true;

      // 获取 Redis 客户端
      const redisClient = app.get("REDIS_CLIENT");

      // 从 deviceSn 解析出 model
      const snObj = SerialNumber.decodeSn(deviceSn);
      const seriesCode = snObj.model.toString();

      // 定义缓存键
      const characterCacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${character.id}`;
      const seriesCacheKey = `${settings.virtualDeviceCheck.cacheKeys.deviceSeriesCode}${seriesCode}`;

      // 清理所有相关缓存
      await redisClient.del(characterCacheKey);
      await redisClient.del(seriesCacheKey);

      // 为 CHARACTER 创建访问策略
      const characterAcp = await createAccessPolicyHelper(
        character.id,
        "VOICE",
        voice.id,
      );

      // 第一次查询，会写入缓存
      await getVirtualDevice(virtualDevice.id);

      // 等待缓存写入
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 检查 CHARACTER scope 的缓存 key
      const characterCache = await redisClient.get(characterCacheKey);
      expect(characterCache).toBeDefined();

      if (characterCache) {
        const parsedCache = JSON.parse(characterCache);
        expect(parsedCache).toContain(`VOICE:${voice.id}`);
      }

      // 为 DEVICE_SERIES_CODE 创建访问策略
      const seriesAcp = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE_SERIES_CODE",
          scope: seriesCode,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 清除所有缓存，再次查询（这样两个 scope 的权限都会被重新获取并缓存）
      await redisClient.del(characterCacheKey);
      await redisClient.del(seriesCacheKey);
      await getVirtualDevice(virtualDevice.id);

      // 等待异步缓存写入完成
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 检查两个 scope 的缓存都被正确写入了
      const characterCacheAfter = await redisClient.get(characterCacheKey);
      expect(characterCacheAfter).toBeDefined();

      const seriesCache = await redisClient.get(seriesCacheKey);
      expect(seriesCache).toBeDefined();

      if (seriesCache) {
        const parsedSeriesCache = JSON.parse(seriesCache);
        expect(parsedSeriesCache).toContain(`VOICE:${voice.id}`);
      }

      // 验证两个缓存 key 不同
      expect(characterCacheKey).not.toBe(seriesCacheKey);

      // 清理
      await deleteAccessPolicy({
        path: { accessPolicyId: characterAcp.data.id },
      });
      await deleteAccessPolicy({ path: { accessPolicyId: seriesAcp.data.id } });
      await redisClient.del(characterCacheKey);
      await redisClient.del(seriesCacheKey);

      // 恢复缓存设置
      settings.virtualDeviceCheck.useCache = false;
    });

    it("应该为 USER scope 使用专用的缓存 key", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 启用缓存
      settings.virtualDeviceCheck.useCache = true;

      // 获取 Redis 客户端
      const redisClient = app.get("REDIS_CLIENT");

      // 获取当前用户 ID
      const userId = user.id;

      // 清理所有相关缓存
      const characterCacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${character.id}`;
      const userCacheKey = `${settings.virtualDeviceCheck.cacheKeys.user}${userId}`;
      await redisClient.del(characterCacheKey);
      await redisClient.del(userCacheKey);

      // 为 USER scope 创建访问策略
      const userAcp = await createAccessPolicy({
        body: {
          scopeLevel: "USER",
          scope: userId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 第一次查询，会写入缓存
      await getVirtualDevice(virtualDevice.id);

      // 等待异步缓存写入完成
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 检查 USER scope 的缓存 key
      const userCache = await redisClient.get(userCacheKey);
      expect(userCache).toBeDefined();

      if (userCache) {
        const parsedCache = JSON.parse(userCache);
        expect(parsedCache).toContain(`VOICE:${voice.id}`);
      }

      // 验证 USER 缓存 key 与其他 scope 不同
      expect(userCacheKey).not.toBe(characterCacheKey);
      expect(userCacheKey).toContain("ACP:USER:");

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: userAcp.data.id } });
      await redisClient.del(userCacheKey);
      await redisClient.del(characterCacheKey);

      // 恢复缓存设置
      settings.virtualDeviceCheck.useCache = false;
    });

    it("应该为 VIRTUAL_DEVICE scope 使用专用的缓存 key", async () => {
      const { virtualDevice, voice, character } = testResources;

      // 启用缓存
      settings.virtualDeviceCheck.useCache = true;

      // 获取 Redis 客户端
      const redisClient = app.get("REDIS_CLIENT");

      // 获取虚拟设备 ID
      const virtualDeviceId = virtualDevice.id;

      // 清理所有相关缓存
      const characterCacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${character.id}`;
      const virtualDeviceCacheKey = `${settings.virtualDeviceCheck.cacheKeys.virtualDevice}${virtualDeviceId}`;
      await redisClient.del(characterCacheKey);
      await redisClient.del(virtualDeviceCacheKey);

      // 为 VIRTUAL_DEVICE scope 创建访问策略
      const virtualDeviceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "VIRTUAL_DEVICE",
          scope: virtualDeviceId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 第一次查询，会写入缓存
      await getVirtualDevice(virtualDeviceId);

      // 等待异步缓存写入完成
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 检查 VIRTUAL_DEVICE scope 的缓存 key
      const virtualDeviceCache = await redisClient.get(virtualDeviceCacheKey);
      expect(virtualDeviceCache).toBeDefined();

      if (virtualDeviceCache) {
        const parsedCache = JSON.parse(virtualDeviceCache);
        expect(parsedCache).toContain(`VOICE:${voice.id}`);
      }

      // 验证 VIRTUAL_DEVICE 缓存 key 与其他 scope 不同
      expect(virtualDeviceCacheKey).not.toBe(characterCacheKey);
      expect(virtualDeviceCacheKey).toContain("ACP:VIRTUAL_DEVICE:");

      // 清理
      await deleteAccessPolicy({
        path: { accessPolicyId: virtualDeviceAcp.data.id },
      });
      await redisClient.del(virtualDeviceCacheKey);
      await redisClient.del(characterCacheKey);

      // 恢复缓存设置
      settings.virtualDeviceCheck.useCache = false;
    });

    it("应该为 DEVICE scope 使用专用的缓存 key", async () => {
      const { virtualDevice, voice, character, gear } = testResources;

      // 启用缓存
      settings.virtualDeviceCheck.useCache = true;

      // 获取 Redis 客户端
      const redisClient = app.get("REDIS_CLIENT");

      // 获取设备 gearId
      const gearId = gear.id;

      // 重新查询虚拟设备以获取最新的 gearId
      const vdWithGear = await getVirtualDevice(virtualDevice.id);
      // 验证虚拟设备已经绑定设备
      expect(vdWithGear.gearId).toBe(gearId);

      // 清理所有相关缓存
      const characterCacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${character.id}`;
      const deviceCacheKey = `${settings.virtualDeviceCheck.cacheKeys.device}${gearId}`;
      await redisClient.del(characterCacheKey);
      await redisClient.del(deviceCacheKey);

      // 为 DEVICE scope 创建访问策略
      const deviceAcp = await createAccessPolicy({
        body: {
          scopeLevel: "DEVICE",
          scope: gearId,
          resourceType: "VOICE",
          resource: voice.id,
          displayOrder: 1,
        },
      });

      // 第一次查询，会写入缓存
      await getVirtualDevice(virtualDevice.id);

      // 等待异步缓存写入完成
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 检查 DEVICE scope 的缓存 key
      const deviceCache = await redisClient.get(deviceCacheKey);
      expect(deviceCache).toBeDefined();

      if (deviceCache) {
        const parsedCache = JSON.parse(deviceCache);
        expect(parsedCache).toContain(`VOICE:${voice.id}`);
      }

      // 验证 DEVICE 缓存 key 与其他 scope 不同
      expect(deviceCacheKey).not.toBe(characterCacheKey);
      expect(deviceCacheKey).toContain("ACP:DEVICE:");

      // 清理
      await deleteAccessPolicy({ path: { accessPolicyId: deviceAcp.data.id } });
      await redisClient.del(deviceCacheKey);
      await redisClient.del(characterCacheKey);

      // 恢复缓存设置
      settings.virtualDeviceCheck.useCache = false;
    });
  });
});

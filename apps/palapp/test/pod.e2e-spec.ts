import { faker } from "@faker-js/faker";
import { deleteUser } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { ApprovalStatusEnum, MemberStatusEnum, PodModule } from "src/pod";
import { PodTypeEnum } from "src/pod/entities/pod.entity";
import { PalAppUser } from "src/user/entities/user.entity";
import { VirtualDeviceModule } from "src/virtual-device";

import { mockUser } from "./factory/user";

describe("pod (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let otherUser: PalAppUser;
  let thirdUser: PalAppUser;
  let token: string;
  let otherToken: string;
  let thirdToken: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-pod-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        VirtualDeviceModule,
        PodModule,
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

    const otherUserMocked = await mockUser(true);
    otherUser = otherUserMocked.user;
    otherToken = otherUserMocked.token;

    const thirdUserMocked = await mockUser(true);
    thirdUser = thirdUserMocked.user;
    thirdToken = thirdUserMocked.token;
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteUser({ path: { userId: otherUser.id } });
      await deleteUser({ path: { userId: thirdUser.id } });
    } catch (error) {
      console.error(error);
    }

    // drop the database
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    // close app
    await app.close();
  });

  it("pod CRUD operations", async () => {
    // 创建虚拟设备（泡泡屋的拥有者）
    const createVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice = createVdResp.body;

    // 创建另一个虚拟设备（非拥有者）
    const createOtherVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const otherVirtualDevice = createOtherVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;
    expect(pod).toBeDefined();
    expect(pod.title).toBe(podData.title);
    expect(pod.type).toBe(podData.type);
    expect(pod.settings.requireApproval).toBe(podData.settings.requireApproval);

    // 非拥有者创建泡泡屋应该失败
    await request(app.getHttpServer())
      .post(`/virtual-devices/${otherVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401);

    // 获取泡泡屋列表
    const listPodsResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const podsList = listPodsResp.body;
    expect(podsList).toBeDefined();
    expect(podsList).toHaveLength(1);
    expect(podsList[0].id).toBe(pod.id);

    // 验证返回的是 PodWithMember 结构
    const podWithMember = podsList[0];
    expect(podWithMember).toHaveProperty("userStatus");
    expect(podWithMember).toHaveProperty("podStatus");
    expect(podWithMember).toHaveProperty("status");
    expect(podWithMember).toHaveProperty("memberThumbnail");
    expect(podWithMember).toHaveProperty("memberCount");
    expect(podWithMember.userStatus).toBeDefined();
    expect(podWithMember.podStatus).toBeDefined();
    expect(podWithMember.status).toBeDefined();

    // 非成员获取泡泡屋列表应该返回空
    const listPodsOtherResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${otherVirtualDevice.id}/pods`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const otherPodsList = listPodsOtherResp.body;
    expect(Array.isArray(otherPodsList)).toBe(true);
    expect(otherPodsList).toHaveLength(0);

    // 获取泡泡屋详情（通过ID）
    const getPodResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const podDetail = getPodResp.body;
    expect(podDetail).toBeDefined();
    expect(podDetail.id).toBe(pod.id);
    expect(podDetail.title).toBe(podData.title);

    // 获取泡泡屋详情（通过digitalId）
    const getPodByDigitalIdResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${virtualDevice.id}/pods/digitalId:${pod.digitalId}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const podDetailByDigitalId = getPodByDigitalIdResp.body;
    expect(podDetailByDigitalId.id).toBe(pod.id);

    // 非成员获取泡泡屋详情应该失败
    await request(app.getHttpServer())
      .get(`/virtual-devices/${otherVirtualDevice.id}/pods/${pod.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 更新泡泡屋
    const updateData = {
      title: faker.company.name(),
      type: PodTypeEnum.INTERCOM,
      settings: {
        requireApproval: false,
        openTime: {
          start: "08:00",
          end: "22:00",
        },
      },
    };

    const updatePodResp = await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}`)
      .send(updateData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const updatedPod = updatePodResp.body;
    expect(updatedPod.title).toBe(updateData.title);
    expect(updatedPod.type).toBe(updateData.type);
    expect(updatedPod.settings.requireApproval).toBe(
      updateData.settings.requireApproval,
    );

    // 非拥有者更新泡泡屋应该失败
    await request(app.getHttpServer())
      .patch(`/virtual-devices/${otherVirtualDevice.id}/pods/${pod.id}`)
      .send(updateData)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 删除泡泡屋 - 非拥有者应该失败
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${otherVirtualDevice.id}/pods/${pod.id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 删除泡泡屋 - 拥有者应该成功
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 删除后再次获取应该失败
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods/${pod.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
  });

  it("pod query parameters", async () => {
    // 创建虚拟设备
    const createVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice = createVdResp.body;

    // 测试查询参数
    const listPodsWithCountResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods?_count=true`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const podsWithCount = listPodsWithCountResp.body;
    expect(Array.isArray(podsWithCount)).toBe(true);

    // 测试其他查询参数（role, status）
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods?role=OWNER&status=JOINED`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 测试 ListPodsType.JOINED
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods?status=JOINED`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 测试 ListPodsType.INVITED
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods?status=INVITED`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 测试 ListPodsType.REQUESTED
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods?status=REQUESTED`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
  });

  it("error cases", async () => {
    // 创建虚拟设备
    const createVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const virtualDevice = createVdResp.body;

    // 获取不存在的泡泡屋
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/pods/nonexistent-pod-id`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 更新不存在的泡泡屋
    await request(app.getHttpServer())
      .patch(`/virtual-devices/${virtualDevice.id}/pods/nonexistent-pod-id`)
      .send({ title: "New Title" })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 删除不存在的泡泡屋
    await request(app.getHttpServer())
      .delete(`/virtual-devices/${virtualDevice.id}/pods/nonexistent-pod-id`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 验证数据校验
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/pods`)
      .send({
        // 缺少必需字段
        title: "", // 空标题
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
  });

  it("leave pod operations", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建成员虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 非成员尝试离开泡泡屋应该失败（POD_MEMBER_NOT_FOUND）
    await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@leave`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404); // 因为成员不在泡泡屋中

    // 拥有者离开自己的泡泡屋
    await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@leave`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);

    // 尝试离开不存在的泡泡屋
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/nonexistent-pod/@leave`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
  });

  it("list pod members and delete pod member operations", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;
    //创建另外一个虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;
    // 添加一个成员
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const member = joinPodResp.body;
    // 测试列出泡泡屋成员
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const membersList = listMembersResp.body;
    expect(membersList).toBeDefined();
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(2);

    const ownerMember = membersList[0];
    expect(ownerMember).toBeDefined();
    expect(ownerMember.id).toBeDefined();

    // 测试带查询参数的成员列表
    const listMembersWithCountResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members?_count=true`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const membersWithCount = listMembersWithCountResp.body;
    expect(Array.isArray(membersWithCount)).toBe(true);

    // 测试获取成员详情
    const getMemberResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${ownerMember.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const memberDetail = getMemberResp.body;
    expect(memberDetail).toBeDefined();
    expect(memberDetail.id).toBe(ownerMember.id);

    // 测试获取不存在的成员详情
    const nonExistentMemberId = "507f1f77bcf86cd799439011";
    const getNonExistentMemberResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${nonExistentMemberId}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(getNonExistentMemberResp.status).toBe(404);

    // 测试移除拥有者成员,拥有者不能删除
    await request(app.getHttpServer())
      .delete(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${ownerMember.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412);
    // 移除另外一个成员
    await request(app.getHttpServer())
      .delete(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${member.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);
  });

  it("setPodOwner operations", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建新拥有者虚拟设备
    const createNewOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const newOwnerVirtualDevice = createNewOwnerVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 测试转移拥有者给另一个用户（非成员应该失败）
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@setOwner`,
      )
      .send({
        ownerId: newOwnerVirtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 测试成功转移拥有者 - 先让新拥有者加入泡泡屋
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${newOwnerVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const newMember = joinPodResp.body;
    expect(newMember.status).toBe(MemberStatusEnum.JOINED);

    // 现在可以成功转移拥有者权限
    const setOwnerResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@setOwner`,
      )
      .send({
        ownerId: newOwnerVirtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const updatedPod = setOwnerResp.body;
    expect(updatedPod).toBeDefined();
    expect(updatedPod.owner?.id).toBe(newOwnerVirtualDevice.id);

    // 验证原拥有者不能再进行拥有者操作
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@setOwner`,
      )
      .send({
        ownerId: ownerVirtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401); // 现在应该是UnauthorizedException

    // 验证新拥有者可以进行拥有者操作
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${newOwnerVirtualDevice.id}/pods/${pod.id}/@setOwner`,
      )
      .send({
        ownerId: newOwnerVirtualDevice.id,
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204); // 设置相同拥有者应该返回204
  });

  it("updatePodMemberAlias operations", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 获取成员列表找到拥有者成员ID
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const membersList = listMembersResp.body;
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(1);
    const ownerMember = membersList[0];

    // 测试更新成员别名
    const newAlias = "新别名";
    const updateAliasResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${ownerMember.id}/@alias`,
      )
      .send({
        alias: newAlias,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const updatedMember = updateAliasResp.body;
    expect(updatedMember.alias).toBe(newAlias);

    // 测试更新不存在的成员别名
    const nonExistentMemberId = "507f1f77bcf86cd799439011";
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${nonExistentMemberId}/@alias`,
      )
      .send({
        alias: "测试别名",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
  });

  it("complete pod join workflow - no approval required", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建申请者虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建不需要审批的泡泡屋 (requireApproval=false)
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 用户申请加入 - 应该直接成功加入
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const joinedMember = joinPodResp.body;
    expect(joinedMember).toBeDefined();
    // requireApproval=false 时直接加入成功
    expect(joinedMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(joinedMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(joinedMember.status).toBe(MemberStatusEnum.JOINED);

    // 验证成员列表包含新成员
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const membersList = listMembersResp.body;
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(2); // 群主 + 新成员

    const newMember = membersList.find(
      (m) => m.virtualDevice?.id === memberVirtualDevice.id,
    );
    expect(newMember).toBeDefined();
    expect(newMember.status).toBe(MemberStatusEnum.JOINED);
  });

  it("complete pod join workflow - approval required", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建申请者虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建需要审批的泡泡屋 (requireApproval=true)
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 用户申请加入 - 应该进入待审批状态
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const pendingMember = joinPodResp.body;
    expect(pendingMember).toBeDefined();
    // requireApproval=true 时进入待审批状态
    expect(pendingMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(pendingMember.podStatus).toBe(ApprovalStatusEnum.PENDING);
    expect(pendingMember.status).toBe(MemberStatusEnum.PENDING_JOIN);

    // 步骤2: 群主同意申请
    const acceptJoinResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@accept`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const approvedMember = acceptJoinResp.body;
    expect(approvedMember).toBeDefined();
    expect(approvedMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(approvedMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(approvedMember.status).toBe(MemberStatusEnum.JOINED);

    // 验证最终状态 - 成员应该已经加入成功
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const membersList = listMembersResp.body;
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(2); // 群主 + 新成员

    const finalMember = membersList.find(
      (m) => m.virtualDevice?.id === memberVirtualDevice.id,
    );
    expect(finalMember).toBeDefined();
    expect(finalMember.status).toBe(MemberStatusEnum.JOINED);
  });

  it("complete pod join workflow - approval required and rejected", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建申请者虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建需要审批的泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 用户申请加入
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const pendingMember = joinPodResp.body;
    expect(pendingMember.status).toBe(MemberStatusEnum.PENDING_JOIN);

    // 步骤2: 群主拒绝申请
    const rejectJoinResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@reject`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const rejectedMember = rejectJoinResp.body;
    expect(rejectedMember).toBeDefined();
    expect(rejectedMember.podStatus).toBe(ApprovalStatusEnum.REJECTED);
    expect(rejectedMember.status).toBe(MemberStatusEnum.NOT_JOINED);

    // 验证最终状态 - 成员应该是拒绝状态但记录保留
    const getMemberResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const finalMember = getMemberResp.body;
    expect(finalMember.podStatus).toBe(ApprovalStatusEnum.REJECTED);
    expect(finalMember.status).toBe(MemberStatusEnum.NOT_JOINED);
  });

  it("cancel pod join workflow", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建申请者虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建需要审批的泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 用户申请加入
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const pendingMember = joinPodResp.body;
    expect(pendingMember.status).toBe(MemberStatusEnum.PENDING_JOIN);

    // 步骤2: 用户取消申请
    await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@cancel`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 验证申请记录已被删除
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
  });

  it("pod join error scenarios", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建申请者虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 首次申请成功
    const joinPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const pendingMember = joinPodResp.body;

    // 重复申请应该失败 (状态不是NOT_JOINED)
    await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // PreconditionFailedException

    // 非群主尝试同意申请应该失败
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@accept`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401); // UnauthorizedException

    // 非群主尝试拒绝申请应该失败
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@reject`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401); // UnauthorizedException

    // 群主同意申请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@accept`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 对已加入的成员再次同意应该失败
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@accept`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // 状态不是PENDING_JOIN

    // 对已加入的成员尝试拒绝应该失败
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${pendingMember.id}/@reject`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // 状态不是PENDING_JOIN
  });

  it("complete pod invitation workflow - invite by digitalId and accept", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建被邀请者虚拟设备
    const createInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviteeVirtualDevice = createInviteeVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 群主通过digitalId邀请用户
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitation = inviteResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.userStatus).toBe(ApprovalStatusEnum.PENDING);
    expect(invitation.podStatus).toBe(ApprovalStatusEnum.APPROVED); // 群主邀请时podStatus直接批准
    expect(invitation.status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(invitation.inviter?.id).toBe(ownerVirtualDevice.id);
    expect(invitation.virtualDevice?.id).toBe(inviteeVirtualDevice.id);

    // 步骤2: 被邀请用户同意邀请
    const acceptResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const acceptedMember = acceptResp.body;
    expect(acceptedMember).toBeDefined();
    expect(acceptedMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(acceptedMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(acceptedMember.status).toBe(MemberStatusEnum.JOINED);

    // 验证最终状态 - 成员应该已经加入成功
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const membersList = listMembersResp.body;
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(2); // 群主 + 被邀请者

    const joinedMember = membersList.find(
      (m) => m.virtualDevice?.id === inviteeVirtualDevice.id,
    );
    expect(joinedMember).toBeDefined();
    expect(joinedMember.status).toBe(MemberStatusEnum.JOINED);

    // 步骤3: 创建第二个泡泡屋用于测试跨pod邀请记录
    const podCData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodCResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podCData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const podC = createPodCResp.body;

    // 创建第四个用户用于podC的邀请
    const createFourthUserResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const fourthVirtualDevice = createFourthUserResp.body;

    // ownerVirtualDevice 邀请第四个用户到 podC
    const inviteToPodCResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${podC.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: fourthVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 第四个用户接受邀请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${fourthVirtualDevice.id}/pods/${podC.id}/@accept`,
      )
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 步骤4: 验证最近邀请列表（从pod调用，应该返回其他pod的邀请记录）
    const recentInviteListResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@recentInviteList`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const recentInviteList = recentInviteListResp.body;
    expect(recentInviteList).toBeDefined();
    expect(Array.isArray(recentInviteList)).toBe(true);
    // 应该只包含podC的邀请，不包含当前pod的邀请
    expect(recentInviteList).toHaveLength(1);
    expect(recentInviteList[0].virtualDevice?.id).toBe(fourthVirtualDevice.id);
    expect(recentInviteList[0].inviter?.id).toBe(ownerVirtualDevice.id);
    expect(recentInviteList[0].status).toBe(MemberStatusEnum.JOINED);

    // 步骤4: 测试普通成员邀请 - requireApproval=false时，普通成员邀请也应该直接批准
    // 创建第三个被邀请者
    const createThirdInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const thirdInviteeVirtualDevice = createThirdInviteeVdResp.body;

    // 已加入的成员（inviteeVirtualDevice）邀请第三个用户
    const memberInviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: thirdInviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const memberInvitation = memberInviteResp.body;
    expect(memberInvitation.userStatus).toBe(ApprovalStatusEnum.PENDING);
    expect(memberInvitation.podStatus).toBe(ApprovalStatusEnum.APPROVED); // requireApproval=false时，普通成员邀请也直接批准
    expect(memberInvitation.status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(memberInvitation.inviter?.id).toBe(inviteeVirtualDevice.id);

    // 第三个被邀请者接受邀请
    const thirdAcceptResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${thirdInviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const thirdAcceptedMember = thirdAcceptResp.body;
    expect(thirdAcceptedMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(thirdAcceptedMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(thirdAcceptedMember.status).toBe(MemberStatusEnum.JOINED); // 直接加入成功

    // 验证最终成员数量
    const finalMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const finalMembersList = finalMembersResp.body;
    expect(Array.isArray(finalMembersList)).toBe(true);
    expect(finalMembersList).toHaveLength(3); // 群主 + 第一个被邀请者 + 第三个被邀请者
  });

  it("complete pod invitation workflow - invite by digitalId and reject", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建被邀请者虚拟设备
    const createInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviteeVirtualDevice = createInviteeVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 群主邀请用户
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitation = inviteResp.body;
    expect(invitation.status).toBe(MemberStatusEnum.PENDING_JOIN);

    // 步骤2: 被邀请用户拒绝邀请
    const rejectResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@reject`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const rejectedMember = rejectResp.body;
    expect(rejectedMember).toBeDefined();
    expect(rejectedMember.userStatus).toBe(ApprovalStatusEnum.REJECTED);
    expect(rejectedMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(rejectedMember.status).toBe(MemberStatusEnum.NOT_JOINED);

    // 验证最终状态 - 成员列表应该只有群主，被邀请者拒绝后保持记录
    const listMembersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const membersList = listMembersResp.body;
    expect(Array.isArray(membersList)).toBe(true);
    expect(membersList).toHaveLength(2); // 群主 + 拒绝的邀请记录

    const rejectedRecord = membersList.find(
      (m) => m.virtualDevice?.id === inviteeVirtualDevice.id,
    );
    expect(rejectedRecord).toBeDefined();
    expect(rejectedRecord.status).toBe(MemberStatusEnum.NOT_JOINED);
    expect(rejectedRecord.userStatus).toBe(ApprovalStatusEnum.REJECTED);

    // 创建第二个泡泡屋用于测试跨pod邀请记录
    const podBData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodBResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podBData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const podB = createPodBResp.body;

    // 创建另一个用户用于podB的邀请
    const createAnotherUserResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const anotherVirtualDevice = createAnotherUserResp.body;

    // ownerVirtualDevice 邀请另一个用户到 podB 并接受
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${podB.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: anotherVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 用户接受邀请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${anotherVirtualDevice.id}/pods/${podB.id}/@accept`,
      )
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 验证最近邀请列表（应该包含podB的邀请记录，不包含当前pod的拒绝记录）
    const recentInviteListResp = await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@recentInviteList`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const recentInviteList = recentInviteListResp.body;
    // 应该包含podB的邀请记录，不包含当前pod被拒绝的邀请
    expect(recentInviteList).toHaveLength(1);
    expect(recentInviteList[0].virtualDevice?.id).toBe(anotherVirtualDevice.id);
    expect(recentInviteList[0].inviter?.id).toBe(ownerVirtualDevice.id);
    expect(recentInviteList[0].status).toBe(MemberStatusEnum.JOINED);
  });

  it("cancel invitation workflow", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建被邀请者虚拟设备
    const createInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviteeVirtualDevice = createInviteeVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 步骤1: 群主邀请用户
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitation = inviteResp.body;
    expect(invitation.status).toBe(MemberStatusEnum.PENDING_JOIN);

    // 步骤2: 邀请者取消邀请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${invitation.id}/@cancel`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 验证邀请记录已被删除
    await request(app.getHttpServer())
      .get(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${invitation.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 被邀请者尝试接受已取消的邀请应该失败
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404); // POD_MEMBER_NOT_FOUND
  });

  it("invitation error scenarios", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建被邀请者虚拟设备
    const createInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviteeVirtualDevice = createInviteeVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 错误1: 邀请不存在的digitalId
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: "nonexistent-digital-id",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404); // VIRTUAL_DEVICE_NOT_FOUND

    // 首次邀请成功
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const invitation = inviteResp.body;

    // 错误2: 重复邀请相同用户
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // USER_IS_ON_POD - 状态不是NOT_JOINED

    // 错误3: 非邀请者尝试取消邀请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/members/${invitation.id}/@cancel`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // VIRTUAL_DEVICE_NOT_INVITER_POD_MEMBER

    // 创建第三方无关虚拟设备
    const createThirdVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const thirdVirtualDevice = createThirdVdResp.body;

    // 错误4: 非被邀请者尝试接受邀请
    await request(app.getHttpServer())
      .post(`/virtual-devices/${thirdVirtualDevice.id}/pods/${pod.id}/@accept`)
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404); // POD_MEMBER_NOT_FOUND - 第三方用户没有待接受的邀请

    // 用户接受邀请
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 错误5: 对已接受的邀请再次接受
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // 状态不是PENDING_JOIN

    // 错误6: 对已接受的邀请尝试拒绝
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@reject`,
      )
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // 状态不是PENDING_JOIN

    // 错误7: 对已接受的邀请尝试取消
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${invitation.id}/@cancel`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(412); // 状态不是PENDING_JOIN
  });

  it("invitation with approval required", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建非拥有者成员虚拟设备（邀请者）
    const createInviterVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviterVirtualDevice = createInviterVdResp.body;

    // 创建被邀请者虚拟设备
    const createInviteeVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const inviteeVirtualDevice = createInviteeVdResp.body;

    // 创建需要审批的泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 让非拥有者成员加入泡泡屋
    const joinResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${inviterVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const memberToApprove = joinResp.body;

    // 群主批准加入
    await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${memberToApprove.id}/@accept`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 现在非拥有者成员发送邀请 - podStatus应该是PENDING（需要群主审批）
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviterVirtualDevice.id}/pods/${pod.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: inviteeVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitation = inviteResp.body;
    expect(invitation.userStatus).toBe(ApprovalStatusEnum.PENDING);
    expect(invitation.podStatus).toBe(ApprovalStatusEnum.PENDING); // 非拥有者邀请需要审批
    expect(invitation.status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(invitation.inviter?.id).toBe(inviterVirtualDevice.id);

    // 被邀请者接受邀请 - 但由于podStatus是PENDING，最终状态仍然是PENDING_JOIN
    const acceptResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${inviteeVirtualDevice.id}/pods/${pod.id}/@accept`,
      )
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const acceptedInvitation = acceptResp.body;
    expect(acceptedInvitation.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(acceptedInvitation.podStatus).toBe(ApprovalStatusEnum.PENDING); // 仍需群主审批
    expect(acceptedInvitation.status).toBe(MemberStatusEnum.PENDING_JOIN); // 仍在待审批状态

    // 群主最终批准 - 现在成员真正加入
    const finalApprovalResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${pod.id}/members/${invitation.id}/@accept`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const finalMember = finalApprovalResp.body;
    expect(finalMember.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(finalMember.podStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(finalMember.status).toBe(MemberStatusEnum.JOINED);
  });

  it("switch chat mode operations", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建成员虚拟设备
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建泡泡屋
    const podData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const pod = createPodResp.body;

    // 让成员加入泡泡屋
    await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${pod.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // 测试1: 切换到AI聊天模式（不传chatTopicId）
    const switchToAIResp1 = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatWithAI`)
      .send({})
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const aiModeDevice1 = switchToAIResp1.body;
    expect(aiModeDevice1).toBeDefined();
    expect(aiModeDevice1.id).toBe(ownerVirtualDevice.id);
    expect(aiModeDevice1.podId).toBeNull();
    expect(aiModeDevice1.podcastId).toBeNull();

    // 测试2: 切换到泡泡屋聊天模式
    const switchToPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatInPod`)
      .send({
        podId: pod.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const podModeDevice = switchToPodResp.body;
    expect(podModeDevice).toBeDefined();
    expect(podModeDevice.id).toBe(ownerVirtualDevice.id);
    expect(podModeDevice.podId).toBe(pod.id);
    expect(podModeDevice.podcastId).toBeNull();

    // 测试3: 成员也可以切换到泡泡屋聊天模式
    const memberSwitchToPodResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/@chatInPod`)
      .send({
        podId: pod.id,
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const memberPodModeDevice = memberSwitchToPodResp.body;
    expect(memberPodModeDevice).toBeDefined();
    expect(memberPodModeDevice.id).toBe(memberVirtualDevice.id);
    expect(memberPodModeDevice.podId).toBe(pod.id);

    // 测试4: 从泡泡屋模式切换回AI模式
    const switchBackToAIResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatWithAI`)
      .send({})
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const backToAIModeDevice = switchBackToAIResp.body;
    expect(backToAIModeDevice).toBeDefined();
    expect(backToAIModeDevice.id).toBe(ownerVirtualDevice.id);
    expect(backToAIModeDevice.podId).toBeNull();
    expect(backToAIModeDevice.podcastId).toBeNull();

    // 错误场景 - 传入无效的chatTopicId格式
    await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatWithAI`)
      .send({
        chatTopicId: "invalid-id-format",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 错误场景 - 缺少必需的podId参数
    await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatInPod`)
      .send({})
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 错误场景 - 不存在的podId
    const nonExistentPodId = "507f1f77bcf86cd799439011";
    await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatInPod`)
      .send({
        podId: nonExistentPodId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 错误场景 - 不存在的chatTopicId
    const nonExistentChatTopicId = "507f1f77bcf86cd799439011";
    await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/@chatWithAI`)
      .send({
        chatTopicId: nonExistentChatTopicId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);
  });

  it("list pods with different ListPodsType filters (JOINED, INVITED, REQUESTED)", async () => {
    // 创建拥有者虚拟设备
    const createOwnerVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: user.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const ownerVirtualDevice = createOwnerVdResp.body;

    // 创建成员虚拟设备（将加入泡泡屋）
    const createMemberVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: otherUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const memberVirtualDevice = createMemberVdResp.body;

    // 创建申请者虚拟设备（将申请加入需要审批的泡泡屋）
    const createApplicantVdResp = await request(app.getHttpServer())
      .post("/virtual-devices")
      .send({
        uid: thirdUser.id,
        digitalId: faker.string.uuid(),
      })
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const applicantVirtualDevice = createApplicantVdResp.body;

    // 创建泡泡屋A（不需要审批）
    const podAData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: false,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodAResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods`)
      .send(podAData)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const podA = createPodAResp.body;

    // 创建泡泡屋B（需要审批）
    const podBData = {
      title: faker.company.name(),
      type: PodTypeEnum.CHAT,
      settings: {
        requireApproval: true,
        openTime: {
          start: "09:00",
          end: "21:00",
        },
      },
    };

    const createPodBResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods`)
      .send(podBData)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const podB = createPodBResp.body;

    // 场景1: 设置 JOINED 场景 - memberVirtualDevice 成功加入 podA
    const joinPodAResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${memberVirtualDevice.id}/pods/${podA.id}/@join`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const joinedMember = joinPodAResp.body;
    expect(joinedMember.status).toBe(MemberStatusEnum.JOINED);

    // 场景2: 设置 INVITED 场景 - ownerVirtualDevice 邀请 applicantVirtualDevice 加入 podA
    const inviteResp = await request(app.getHttpServer())
      .post(
        `/virtual-devices/${ownerVirtualDevice.id}/pods/${podA.id}/@inviteByDigitalId`,
      )
      .send({
        digitalId: applicantVirtualDevice.digitalId,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitation = inviteResp.body;
    expect(invitation.status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(invitation.inviter?.id).toBe(ownerVirtualDevice.id);

    // 场景3: 设置 REQUESTED 场景 - ownerVirtualDevice 主动申请加入需要审批的 podB
    const requestJoinResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${ownerVirtualDevice.id}/pods/${podB.id}/@join`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const requestedMember = requestJoinResp.body;
    expect(requestedMember.status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(requestedMember.inviter).toBeUndefined();

    // 验证1: 测试 JOINED 查询 - memberVirtualDevice 应该看到已加入的 podA 和拥有的 podB
    const joinedPodsResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${memberVirtualDevice.id}/pods?status=JOINED`)
      .set("Authorization", `Bearer ${otherToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const joinedPods = joinedPodsResp.body;
    expect(joinedPods).toHaveLength(2); // podA (加入的) 和 podB (拥有的)

    // 找到对应的泡泡屋
    const joinedPodA = joinedPods.find((p) => p.id === podA.id);
    const joinedPodB = joinedPods.find((p) => p.id === podB.id);

    expect(joinedPodA).toBeDefined();
    expect(joinedPodA.status).toBe(MemberStatusEnum.JOINED);
    expect(joinedPodA.userStatus).toBe(ApprovalStatusEnum.APPROVED);
    expect(joinedPodA.podStatus).toBe(ApprovalStatusEnum.APPROVED);

    expect(joinedPodB).toBeDefined();
    expect(joinedPodB.status).toBe(MemberStatusEnum.JOINED);

    // 验证2: 测试 INVITED 查询 - applicantVirtualDevice 应该看到被邀请的 podA
    const invitedPodsResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${applicantVirtualDevice.id}/pods?status=INVITED`)
      .set("Authorization", `Bearer ${thirdToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const invitedPods = invitedPodsResp.body;
    expect(invitedPods).toHaveLength(1);
    expect(invitedPods[0].id).toBe(podA.id);
    expect(invitedPods[0].status).toBe(MemberStatusEnum.PENDING_JOIN);
    expect(invitedPods[0].userStatus).toBe(ApprovalStatusEnum.PENDING);

    // 验证3: 测试 REQUESTED 查询 - 我主动申请加入的泡泡屋（包括我创建的）
    const requestedPodsResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${ownerVirtualDevice.id}/pods?status=REQUESTED`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    const requestedPods = requestedPodsResp.body;
    expect(requestedPods).toHaveLength(1); // 只包含我主动申请加入的

    // 验证4: 验证 PodWithMember 结构完整性
    const podWithMember = joinedPods[0];
    expect(podWithMember).toHaveProperty("id");
    expect(podWithMember).toHaveProperty("digitalId");
    expect(podWithMember).toHaveProperty("title");
    expect(podWithMember).toHaveProperty("type");
    expect(podWithMember).toHaveProperty("owner");
    expect(podWithMember).toHaveProperty("memberCount");
    expect(podWithMember).toHaveProperty("memberThumbnail");
    expect(podWithMember).toHaveProperty("settings");
    expect(podWithMember).toHaveProperty("userStatus");
    expect(podWithMember).toHaveProperty("podStatus");
    expect(podWithMember).toHaveProperty("status");
    expect(podWithMember).toHaveProperty("createAt");
    expect(podWithMember).toHaveProperty("updateAt");
  });
});

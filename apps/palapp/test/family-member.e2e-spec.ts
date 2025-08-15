import { faker } from "@faker-js/faker";
import { deleteUser, updateUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  createInvitation,
  createVirtualDevice,
  deleteInvitation,
  deleteVirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ThrottlerModule, seconds } from "@nestjs/throttler";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";
import { Connection, Types } from "mongoose";
import { ThrottlerStorageRedisService } from "nestjs-throttler-storage-redis";
import request from "supertest";

import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { AuthClientService } from "src/auth-client/auth-client.service";
import { settings } from "src/config";
import { InvitationModule } from "src/invitation";
import { PalAppUser } from "src/user/entities/user.entity";
import {
  FamilyMemberRelationshipEnum,
  PalAppVirtualDevice,
  VirtualDeviceModule,
} from "src/virtual-device";

import { mockUser } from "./factory/user";
const invitationData = {
  vdAvatar: faker.image.avatar(),
  vdChildName: faker.person.fullName(),
  creatorName: faker.person.fullName(),
};

describe("Family member (e2e)", () => {
  let app: INestApplication;
  let user: PalAppUser;
  let virtualDevice: PalAppVirtualDevice;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/palapp-family-member-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AuthClientModule,
        VirtualDeviceModule,
        InvitationModule,
        ThrottlerModule.forRootAsync({
          useFactory: () => ({
            throttlers: [
              {
                ttl: seconds(60),
                limit: 10,
              },
            ],
            storage: new ThrottlerStorageRedisService(settings.redis),
          }),
        }),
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

    await updateUser({
      path: {
        userId: user.id,
      },
      body: {
        nickname: invitationData.creatorName,
      },
    });

    const virtualDeviceResp = await createVirtualDevice({
      body: {
        uid: user.id,
        avatar: invitationData.vdAvatar,
        child: { name: invitationData.vdChildName },
      },
    });

    virtualDevice = PalAppVirtualDevice.transToInstance(virtualDeviceResp.data);
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
      await deleteVirtualDevice({
        path: {
          virtualDeviceId: virtualDevice.id,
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
    if (cacheManager && cacheManager.store?.getClient) {
      cacheManager.store.getClient((_: any, { client }: any) => {
        client.disconnect();
      });
    }
    // close app
    await app.close();
  });

  it("family members manage", async () => {
    // 邀请家庭成员
    const inviteResp1 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/family-members/@invite`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const invitation = inviteResp1.body;
    expect(invitation).toBeDefined();
    expect(invitation.code).toBeDefined();
    expect(invitation.invitationId).toBeDefined();
    expect(invitation.url).toBe(
      `${settings.www.endpoint}/invitation/${invitation.invitationId}`,
    );

    const getInviteResp = await request(app.getHttpServer())
      .get(`/invitations/${invitation.invitationId}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const getInvite = getInviteResp.body;
    expect(getInvite).toBeDefined();
    expect(getInvite.id).toBe(invitation.invitationId);
    expect(getInvite.vdAvatar).toBe(invitationData.vdAvatar);
    expect(getInvite.vdChildName).toBe(invitationData.vdChildName);
    expect(getInvite.creatorName).toBe(invitationData.creatorName);

    const mockMember2 = await mockUser(true);
    const user2 = mockMember2.user;
    const token2 = mockMember2.token;

    // 查看家庭成员
    const membersResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const members = membersResp.body;
    expect(members).toBeDefined();
    expect(members).toHaveLength(0);

    // 访问虚拟设备
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);
    // 访问虚拟设备家庭成员
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    const membersResp1 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const members1 = membersResp1.body;
    expect(members1).toBeDefined();
    expect(members1).toHaveLength(0);

    // 接受邀请
    const acceptResp = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/family-members/@accept`)
      .send({
        code: invitation.code,
        invitationId: invitation.invitationId,
      })
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const acceptMember = acceptResp.body;
    expect(acceptMember).toBeDefined();
    expect(acceptMember).toMatchObject({
      uid: user2.id,
    });

    const membersResp2 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const members2 = membersResp2.body;
    expect(members2).toBeDefined();
    expect(members2).toHaveLength(1);

    // 访问虚拟设备
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}`)
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    // 访问虚拟设备家庭成员
    await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    // 邀请家庭成员
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/family-members/@invite`)
      .send({
        phone: faker.phone.number(),
        uid: new Types.ObjectId().toString(),
      })
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    // 拒绝邀请
    const mockMember3 = await mockUser(true);
    const user3 = mockMember3.user;
    const token3 = mockMember3.token;
    const invitation2Resp = await createInvitation({
      body: { virtualDeviceId: virtualDevice.id },
    });
    const invitation2 = invitation2Resp.data;
    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/family-members/@reject`)
      .send({
        invitationId: invitation2.id,
        code: invitation2.code,
      })
      .set("Authorization", `Bearer ${token3}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    const membersResp3 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const members3 = membersResp3.body;
    expect(members3).toBeDefined();
    expect(members3).toHaveLength(1);

    // owner 更新家庭成员
    const updatedRes = await request(app.getHttpServer())
      .patch(
        `/virtual-devices/${virtualDevice.id}/family-members/${acceptMember.id}`,
      )
      .send({
        relationship: FamilyMemberRelationshipEnum.BROTHER,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const updated = updatedRes.body;
    expect(updated).toBeDefined();
    expect(updated.id).toBe(acceptMember.id);
    expect(updated.relationship).toBe(FamilyMemberRelationshipEnum.BROTHER);

    // 非 owner 无法更新家庭成员
    await request(app.getHttpServer())
      .patch(
        `/virtual-devices/${virtualDevice.id}/family-members/${acceptMember.id}`,
      )
      .send({
        relationship: FamilyMemberRelationshipEnum.DAD,
      })
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    // owner 删除家庭成员
    await request(app.getHttpServer())
      .delete(
        `/virtual-devices/${virtualDevice.id}/family-members/${acceptMember.id}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    const membersResp4 = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const members4 = membersResp4.body;
    expect(members4).toBeDefined();
    expect(members4).toHaveLength(0);

    // 非 owner 无法删除家庭成员
    await request(app.getHttpServer())
      .delete(
        `/virtual-devices/${virtualDevice.id}/family-members/${acceptMember.id}`,
      )
      .set("Authorization", `Bearer ${token2}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(403);

    try {
      await deleteUser({ path: { userId: user2.id } });
      await deleteUser({ path: { userId: user3.id } });
      await deleteInvitation({
        path: {
          invitationId: invitation.invitationId,
        },
      });
      await deleteInvitation({ path: { invitationId: invitation2.id } });
    } catch (error) {
      // ignore
    }
  });
});

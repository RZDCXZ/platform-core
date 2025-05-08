import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { delay } from "@repo/ts-utils/helpers";
import { lodash } from "@repo/ts-utils/lodash";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule, JwtAuthGuard } from "src/auth";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { VdInvitationType } from "src/device-log/entities/payload-vd-invitation.entity";
import { InvitationModule, InvitationStatus } from "src/invitation";
import { PresetPromptModule } from "src/preset-prompt";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";
import {
  FamilyMemberRelationship,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("Virtual device share (e2e)", () => {
  let app: INestApplication;
  let userService: UserService;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-virtual-device-share-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        VirtualDeviceModule,
        DeviceLogModule,
        TtsModelModule,
        VoiceModule,
        EventEmitterModule.forRoot(),
        PresetPromptModule,
        InvitationModule,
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
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    userService = moduleFixture.get<UserService>(UserService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);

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
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 邀请家庭成员并接受
  it("device invite family member and accept", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: "character name",
      avatar: "character avatar",
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: "character story",
      child: {
        name: "Kid name",
        calcAge: 3,
        birthday: dayjs("2020-03-12").toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: "Relationship with kids",
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post("/invitations")
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(invitationResp.statusCode).toBe(201);
    let invitation = invitationResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.status).toBe(InvitationStatus.PENDING);
    await delay(1000);
    //校验日志
    let logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(lodash.toPlainObject(logs[0])).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.NEW,
      }),
    );

    // 接受邀请, 使用错误code
    invitationResp = await request(app.getHttpServer())
      .post(`/invitations/${invitation.id}/@accept`)
      .send({
        code: "xxxj",
        uid: user.id,
        relationship: FamilyMemberRelationship.BROTHER,
        phone: "xxxx",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(invitationResp.statusCode).toBe(400);

    // 接受邀请, 使用正确code
    const { user: memberUser, token: memberToken } = await mockUser(true);
    invitationResp = await request(app.getHttpServer())
      .post(`/invitations/${invitation.id}/@accept`)
      .send({
        code: invitation.code,
        uid: memberUser.id,
        relationship: FamilyMemberRelationship.BROTHER,
        phone: "xxxx",
      })
      .set("Authorization", `Bearer ${memberToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(invitationResp.statusCode).toBe(200);
    invitation = invitationResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.status).toBe(InvitationStatus.ACCEPTED);
    await delay(1000);
    //校验日志
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: memberUser.id,
      _sort: "-createAt",
    });
    expect(logs[0]).toMatchObject({
      userIds: [memberUser.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.ACCEPT,
        familyMemberId: invitationResp.headers["family-member-id"],
      }),
    );

    //查看家庭成员列表
    const familyMemberListResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(1);

    await userService.delete(memberUser.id);
  });

  // 邀请家庭成员并取消
  it("device invite family member and cancel", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: "character name",
      avatar: "character avatar",
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: "character story",
      child: {
        name: "Kid name",
        calcAge: 3,
        birthday: dayjs("2020-03-12").toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: "Relationship with kids",
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post("/invitations")
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(invitationResp.statusCode).toBe(201);
    const invitation = invitationResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.status).toBe(InvitationStatus.PENDING);
    await delay(1000);
    //校验日志
    let logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(lodash.toPlainObject(logs[0])).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.NEW,
      }),
    );

    // 取消邀请
    invitationResp = await request(app.getHttpServer())
      .delete(`/invitations/${invitation.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(invitationResp.statusCode).toBe(204);
    await delay(1000);
    //校验日志, 有取消的日志
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(lodash.toPlainObject(logs[0])).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.CANCEL,
      }),
    );

    // 查询家庭成员列表为0
    const familyMemberListResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(0);
  });

  // 邀请家庭成员并拒绝
  it("device invite family member and reject", async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: "character name",
      avatar: "character avatar",
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: "character story",
      child: {
        name: "Kid name",
        calcAge: 3,
        birthday: dayjs("2020-03-12").toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: "Relationship with kids",
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post("/invitations")
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(invitationResp.statusCode).toBe(201);
    let invitation = invitationResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.status).toBe(InvitationStatus.PENDING);
    await delay(1000);
    //校验日志
    let logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(lodash.toPlainObject(logs[0])).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.NEW,
      }),
    );

    const { user: memberUser, token: memberToken } = await mockUser(true);
    invitationResp = await request(app.getHttpServer())
      .post(`/invitations/${invitation.id}/@reject`)
      .send({
        code: invitation.code,
      })
      .set("Authorization", `Bearer ${memberToken}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(invitationResp.statusCode).toBe(200);
    invitation = invitationResp.body;
    expect(invitation).toBeDefined();
    expect(invitation.status).toBe(InvitationStatus.REJECTED);
    await delay(1000);
    //校验日志, 有拒绝的日志
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: memberUser.id,
      _sort: "-createAt",
    });
    expect(lodash.toPlainObject(logs[0])).toMatchObject({
      userIds: [memberUser.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.REJECT,
      }),
    );

    // 查询家庭成员列表为0
    const familyMemberListResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(0);

    await userService.delete(memberUser.id);
  });
});

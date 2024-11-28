import { CoreAPIClient } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import { toPlainObject } from 'lodash';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { Gender } from 'src/common/person';
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from 'src/device-log';
import { VdInvitationType } from 'src/device-log/entities/payload-vd-invitation.entity';
import { InvitationStatus } from 'src/invitation';
import { delay } from 'src/lib/lang/time';
import { TtsModel, TtsModelService } from 'src/tts-model';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';
import {
  FamilyMemberRelationship,
  VirtualDeviceService,
} from 'src/virtual-device';
import { Voice, VoiceService } from 'src/voice';

import { mockUser } from './factory/user';

describe('Virtual device share (e2e)', () => {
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
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // 既然使用了内存数据库，那这个就没作用的
  // const mongoUrl = `${settings.mongo.test}/virtual-device-share-e2e`;

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();

    userService = moduleFixture.get<UserService>(UserService);
    virtualDeviceService =
      moduleFixture.get<VirtualDeviceService>(VirtualDeviceService);
    deviceLogService = moduleFixture.get<DeviceLogService>(DeviceLogService);
    ttsModelService = moduleFixture.get<TtsModelService>(TtsModelService);
    voiceService = moduleFixture.get<VoiceService>(VoiceService);

    authClient = await moduleFixture.get('AUTH_CLIENT');

    const userMocked = await mockUser(authClient, true);
    user = userMocked.user;
    token = userMocked.token;

    ttsModel = await ttsModelService.create({
      driver: 'xxx',
      name: 'xxx',
      parameter: 'xxx',
      secrets: 'xxx',
      vendor: 'xxx',
    });
    voice = await voiceService.create({
      name: 'Test voice name',
      voicer: 'Test voicer',
      ttsModelId: ttsModel.id,
      parameter: 'Test voice parameter',
      showcase: 'Test voice showcase',
    });
  });

  afterEach(async () => {
    await app.close();
    await mongod.stop();
  });

  // 邀请家庭成员并接受
  it(`device invite family member and accept`, async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: 'character name',
      avatar: 'character avatar',
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: 'character story',
      child: {
        name: 'Kid name',
        calcAge: 3,
        birthday: dayjs('2020-03-12').toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: 'Relationship with kids',
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post(`/invitations`)
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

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
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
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
        code: 'xxxj',
        uid: user.id,
        relationship: FamilyMemberRelationship.BROTHER,
        phone: 'xxxx',
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
    expect(invitationResp.statusCode).toBe(400);

    // 接受邀请, 使用正确code
    const { user: memberUser, token: memberToken } = await mockUser(
      authClient,
      true,
    );
    invitationResp = await request(app.getHttpServer())
      .post(`/invitations/${invitation.id}/@accept`)
      .send({
        code: invitation.code,
        uid: memberUser.id,
        relationship: FamilyMemberRelationship.BROTHER,
        phone: 'xxxx',
      })
      .set('Authorization', `Bearer ${memberToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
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
      _sort: '-createAt',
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
        familyMemberId: invitationResp.headers['family-member-id'],
      }),
    );

    //查看家庭成员列表
    const familyMemberListResp = await request(app.getHttpServer())
      .get(`/virtual-devices/${virtualDevice.id}/family-members`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(1);

    await userService.delete(memberUser.id);
  });

  // 邀请家庭成员并取消
  it(`device invite family member and cancel`, async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: 'character name',
      avatar: 'character avatar',
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: 'character story',
      child: {
        name: 'Kid name',
        calcAge: 3,
        birthday: dayjs('2020-03-12').toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: 'Relationship with kids',
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post(`/invitations`)
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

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
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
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
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
    expect(invitationResp.statusCode).toBe(204);
    await delay(1000);
    //校验日志, 有取消的日志
    logs = await deviceLogService.list({
      source: DeviceLogSource.USER,
      type: [DeviceLogType.VD_INVITATION],
      userId: user.id,
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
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
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(0);
  });

  // 邀请家庭成员并拒绝
  it(`device invite family member and reject`, async () => {
    const virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: 'character name',
      avatar: 'character avatar',
      gender: Gender.FEMALE,
      voiceId: voice.id,
      story: 'character story',
      child: {
        name: 'Kid name',
        calcAge: 3,
        birthday: dayjs('2020-03-12').toDate(),
        gender: Gender.FEMALE,
        calcGender: Gender.FEMALE,
        relationship: 'Relationship with kids',
      },
    });

    // 邀请家庭成员
    let invitationResp = await request(app.getHttpServer())
      .post(`/invitations`)
      .send({
        virtualDeviceId: virtualDevice.id,
      })
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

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
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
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

    const { user: memberUser, token: memberToken } = await mockUser(
      authClient,
      true,
    );
    invitationResp = await request(app.getHttpServer())
      .post(`/invitations/${invitation.id}/@reject`)
      .send({
        code: invitation.code,
      })
      .set('Authorization', `Bearer ${memberToken}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');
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
      _sort: '-createAt',
    });
    expect(toPlainObject(logs[0])).toMatchObject({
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
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json');

    expect(familyMemberListResp.statusCode).toBe(200);
    const familyMemberList = familyMemberListResp.body;
    expect(familyMemberList).toBeDefined();
    expect(familyMemberList.length).toBe(0);

    await userService.delete(memberUser.id);
  });
});

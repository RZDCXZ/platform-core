import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import {
  ChangeVirtualDeviceChatModeDto,
  VirtualDeviceChatMode,
} from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { delay } from "@repo/ts-utils/time";
import { ObjectId } from "mongodb";
import { Connection } from "mongoose";
import request from "supertest";

import { AlbumModule } from "src/album";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import {
  DeviceLogModule,
  DeviceLogService,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { LabelModule } from "src/label/label.module";
import { dayjs } from "src/lib/dayjs";
import { PresetPromptModule } from "src/preset-prompt";
import { TtsModel, TtsModelModule, TtsModelService } from "src/tts-model";
import { PalUser } from "src/user/entities/user.entity";
import {
  VirtualDevice,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";
import { Voice, VoiceModule, VoiceService } from "src/voice";

import { mockUser } from "./factory/user";

describe("virtual device chat type (e2e)", () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let deviceLogService: DeviceLogService;
  let ttsModelService: TtsModelService;
  let voiceService: VoiceService;
  let user: PalUser;
  let token: string;
  let ttsModel: TtsModel;
  let voice: Voice;
  let virtualDevice: VirtualDevice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-virtual-device-chat-type-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthClientModule,
        AuthModule,
        AlbumModule,
        VirtualDeviceModule,
        DeviceLogModule,
        TtsModelModule,
        VoiceModule,
        EventEmitterModule.forRoot(),
        PresetPromptModule,
        LabelModule,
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

  it("change virtual device chat type to chat topic", async () => {
    virtualDevice = await virtualDeviceService.create({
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

    // 更新聊天类型至 Chat Topic
    const dto: ChangeVirtualDeviceChatModeDto = {
      chatMode: VirtualDeviceChatMode.CHAT_TOPIC,
      id: new ObjectId().toString(),
    };
    const updateResp1 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send(dto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp1.statusCode).toBe(200);
    const virtualDevice1 = updateResp1.body;
    expect(virtualDevice1).toBeDefined();
    expect(virtualDevice1.chatTopicId).toBe(dto.id);
    expect(virtualDevice1.podId).toBeNull();
    expect(virtualDevice1.podcastId).toBeNull();
    expect(virtualDevice1.playlistId).toBeNull();
    await delay(1000);
    // 校验Log
    const logs1 = await deviceLogService.list({
      type: [DeviceLogType.VD_CHANGE_CHAT_MODE],
      userId: user.id,
      chatTopicIds: [dto.id],
      _sort: "-createAt",
    });
    expect(logs1[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs1[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        changeChatModeReq: dto,
      }),
    );

    // 重置聊天类型
    const dto2: ChangeVirtualDeviceChatModeDto = {
      chatMode: VirtualDeviceChatMode.CHAT_TOPIC,
      id: null,
    };
    const updateResp2 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatMode`)
      .send(dto2)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp2.statusCode).toBe(200);
    const virtualDevice2 = updateResp2.body;
    expect(virtualDevice2).toBeDefined();
    expect(virtualDevice2.chatTopicId).toBeNull();
    expect(virtualDevice2.podId).toBeNull();
    expect(virtualDevice2.podcastId).toBeNull();
    expect(virtualDevice2.playlistId).toBeNull();
    await delay(1000);
    // 校验Log
    const logs2 = await deviceLogService.list({
      type: [DeviceLogType.VD_CHANGE_CHAT_MODE],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs2[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs2[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        changeChatModeReq: dto2,
      }),
    );

    // 切换聊天类型至 Pod
    const dto3: ChangeVirtualDeviceChatModeDto = {
      chatMode: VirtualDeviceChatMode.POD,
      id: new ObjectId().toString(),
    };
    const updateResp3 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send(dto3)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp3.statusCode).toBe(200);
    const virtualDevice3 = updateResp3.body;
    expect(virtualDevice3).toBeDefined();
    expect(virtualDevice3.podId).toBe(dto3.id);
    expect(virtualDevice3.chatTopicId).toBeNull();
    expect(virtualDevice3.podcastId).toBeNull();
    expect(virtualDevice3.playlistId).toBeNull();
    await delay(1000);
    // 校验Log
    const logs3 = await deviceLogService.list({
      type: [DeviceLogType.VD_CHANGE_CHAT_MODE],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs3[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs3[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        changeChatModeReq: dto3,
      }),
    );

    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send({
        chatMode: VirtualDeviceChatMode.POD,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 切换聊天类型至 Podcast
    const dto4: ChangeVirtualDeviceChatModeDto = {
      chatMode: VirtualDeviceChatMode.PODCAST,
      id: new ObjectId().toString(),
    };
    const updateResp4 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send(dto4)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp4.statusCode).toBe(200);
    const virtualDevice4 = updateResp4.body;
    expect(virtualDevice4).toBeDefined();
    expect(virtualDevice4.podId).toBeNull;
    expect(virtualDevice4.chatTopicId).toBeNull;
    expect(virtualDevice4.playlistId).toBeNull;
    expect(virtualDevice4.podcastId).toBe(dto4.id);
    await delay(1000);
    // 校验Log
    const logs4 = await deviceLogService.list({
      type: [DeviceLogType.VD_CHANGE_CHAT_MODE],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs4[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs4[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        changeChatModeReq: dto4,
      }),
    );

    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send({
        chatMode: VirtualDeviceChatMode.PODCAST,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 切换聊天类型至 Album
    const dto5: ChangeVirtualDeviceChatModeDto = {
      chatMode: VirtualDeviceChatMode.ALBUM,
      id: new ObjectId().toString(),
    };

    const updateResp5 = await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send(dto5)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json");
    expect(updateResp5.statusCode).toBe(200);
    const virtualDevice5 = updateResp5.body;
    expect(virtualDevice5).toBeDefined();
    expect(virtualDevice5.podId).toBeNull;
    expect(virtualDevice5.chatTopicId).toBeNull;
    expect(virtualDevice5.podcastId).toBeNull;
    expect(virtualDevice5.playlistId).toBeDefined();
    await delay(1000);
    // 校验Log
    const logs5 = await deviceLogService.list({
      type: [DeviceLogType.VD_CHANGE_CHAT_MODE],
      userId: user.id,
      _sort: "-createAt",
    });
    expect(logs5[0]).toMatchObject({
      userIds: [user.id],
      virtualDeviceIds: [virtualDevice.id],
    });
    expect(logs5[0].payload).toBe(
      JSON.stringify({
        virtualDeviceId: virtualDevice.id,
        changeChatModeReq: dto5,
      }),
    );

    await request(app.getHttpServer())
      .post(`/virtual-devices/${virtualDevice.id}/@changeChatType`)
      .send({
        chatMode: VirtualDeviceChatMode.ALBUM,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
  });
});

import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { Gender } from "src/common/person";
import { settings } from "src/config";
import { ConversationModule } from "src/conversation";
import { ConversationType } from "src/conversation/dto/create-conversation.dto";
import { DeviceLogModule } from "src/device-log";
import { DeviceLogBackupProcessor } from "src/device-log/device-log-backup.processor";
import { AiotMessageEmotion } from "src/device-log/entities/payload-aiot-input-message.entity";
import { PresetPromptModule } from "src/preset-prompt";
import { PalUser } from "src/user/entities/user.entity";
import {
  VirtualDevice,
  VirtualDeviceModule,
  VirtualDeviceService,
} from "src/virtual-device";

import { mockUser } from "./factory/user";

describe("conversation (e2e)", () => {
  let app: INestApplication;
  let virtualDeviceService: VirtualDeviceService;
  let user: PalUser;
  let token: string;
  let virtualDevice: VirtualDevice;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pal-conversation-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        ConversationModule,
        VirtualDeviceModule,
        EventEmitterModule.forRoot(),
        PresetPromptModule,
        DeviceLogModule,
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

    const userMocked = await mockUser(true);
    user = userMocked.user;
    token = userMocked.token;

    virtualDevice = await virtualDeviceService.create({
      uid: user.id,
      name: "character name",
      avatar: "character avatar",
      gender: Gender.FEMALE,
      story: "character story",
    });
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  // 创建对话日志
  it("create message log", async () => {
    await request(app.getHttpServer())
      .post("/conversations")
      .send({
        type: ConversationType.AIOT_INPUT_MESSAGE,
        userId: user.id,
        payload: JSON.stringify({
          messageId: faker.string.uuid(),
          text: faker.lorem.sentence(),
          emotion: AiotMessageEmotion.ANGRY,
          deviceVersion: "1",
          agentVersion: "1",
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: virtualDevice.id,
          durationMilliSec: 10000,
        }),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const vdUpdated = await virtualDeviceService.get(virtualDevice.id);
    expect(vdUpdated.chatMilliSec).toBe(10000);
    expect(vdUpdated.chatCount).toBe(1);

    await request(app.getHttpServer())
      .post("/conversations")
      .send({
        type: ConversationType.AITO_OUTPUT_MESSAGE,
        userId: user.id,
        payload: JSON.stringify({
          messageId: faker.string.uuid(),
          text: faker.lorem.sentence(),
          emotion: AiotMessageEmotion.ANGRY,
          deviceVersion: "1",
          agentVersion: "1",
          gearId: new Types.ObjectId().toString(),
          virtualDeviceId: virtualDevice.id,
          durationMilliSec: 2567,
        }),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const vdUpdated1 = await virtualDeviceService.get(virtualDevice.id);
    expect(vdUpdated1.chatMilliSec).toBe(12567);
    expect(vdUpdated1.chatCount).toBe(2);
  });
});

import { faker } from "@faker-js/faker";
import {
  createUser,
  CreateUserDto,
  login,
  User,
  client,
  Namespace,
  getNamespace,
  createNamespace,
} from "@haivivi/auth-sdk-ts-fetch";
import {
  createPartner,
  getPartner,
  Partner,
} from "@haivivi/portal-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { Types, Connection } from "mongoose";
import request from "supertest";

import { ByWhoInterceptor, JwtPayload } from "src/auth";
import { CreateChannelDto } from "src/channel/dto/create-channel.dto";
import { Channel, ChannelStatus } from "src/channel/entities/channel.entity";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { CreateDeviceDto } from "src/device/dto/create-device.dto";
import { Device } from "src/device/entities/device.entity";
import { CreateMessageDto } from "src/message/dto/create-message.dto";
import {
  Message,
  MessageChannel,
  MessagePushActionEnum,
  MessageStatus,
} from "src/message/entities/message.entity";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import { Project, ProjectStatus } from "src/project/entities/project.entity";
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import {
  Provider,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import { Recipient } from "src/recipient/entities/recipient.entity";
import { CreateSMSTemplateDto } from "src/sms-template/dto/create-sms-template.dto";
import {
  SMSTemplate,
  SMSTemplateType,
} from "src/sms-template/entities/sms-template.entity";

import { AppModule } from "../src/app.module";
import { settings } from "../src/config/settings";

const ns = "push-project-load";

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: ns,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

export const mockProvider = (projectId: string): CreateProviderDto => ({
  projectId,
  status: ProviderStatus.ACTIVE,
  name: faker.string.alphanumeric(),
  type: faker.helpers.arrayElement([
    ProviderType.JIGUANG,
    ProviderType.UMENG,
    ProviderType.HUOSHAN,
  ]),
  code: faker.string.alphanumeric(),
  auth: {
    appKey: faker.string.alphanumeric(),
    appSecret: faker.string.alphanumeric(),
    appId: faker.string.alphanumeric(),
    masterSecret: faker.string.alphanumeric(),
    accessKeyId: faker.string.alphanumeric(),
    accessKeySecret: faker.string.alphanumeric(),
  },
  createBy: new ObjectId().toString(),
});

const mockSMSTemplate = (
  projectId: string,
  providerId: string,
): CreateSMSTemplateDto => ({
  type: SMSTemplateType.CAPTCHA,
  projectId,
  providerId,
  providerTemplateId: faker.string.alphanumeric(),
  name: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

export const mockChannel = (
  projectId: string,
  type: MessageChannel,
  providerIds: string[],
): CreateChannelDto => ({
  projectId,
  providerIds,
  status: ChannelStatus.ACTIVE,
  type,
  name: faker.string.uuid(),
  createBy: new ObjectId().toString(),
});

const mockDeliveryRecord = (
  projectId: string,
  messageId: string,
  providerId: string,
  recipientId: string,
  userId: string,
): CreateDeliveryRecordDto => ({
  projectId,
  providerId,
  messageId,
  channel: MessageChannel.APP_PUSH,
  language: "zh-CN",
  status: DeliveryStatus.PENDING,
  userId,
  recipientId,
  platform: "iOS",
  createBy: new ObjectId().toString(),
});

export const mockRecipient = (
  projectId: string,
  userId: string,
): CreateRecipientDto => ({
  userId,
  projectId,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  language: [],
  tags: [faker.string.alphanumeric()],
  preferences: {
    notification: {
      allowedNotificationTags: ["a"],
      blockedNotificationTags: ["b"],
      doNotDisturbStart: faker.date.past(),
      doNotDisturbEnd: faker.date.future(),
      doNotDisturbTimeZone: "Asia/Shanghai",
    },
  },
  createBy: new ObjectId().toString(),
});

const mockMessage = (
  projectId: string,
  appPushChannelId: string,
): CreateMessageDto => ({
  projectId,
  status: MessageStatus.DRAFT,
  title: faker.string.alphanumeric(),
  contents: {
    appPush: {
      channelId: appPushChannelId,
      languageItems: [
        {
          languageCode: "zh-CN",
          title: faker.string.alphanumeric(),
          body: faker.string.alphanumeric(),
          icon: faker.string.alphanumeric(),
          imageUrl: faker.string.alphanumeric(),
          sound: faker.string.alphanumeric(),
          badge: faker.number.int({
            min: 0,
            max: 100,
          }),
          action: {
            type: MessagePushActionEnum.INTERNAL_ACTION,
            value: "action",
          },
          displayType: "type",
          displayStyle: "style",
        },
      ],
    },
  },
  scheduledAt: dayjs().add(1, "d").toDate(),
  expiresAt: dayjs().add(3, "d").toDate(),
  createBy: new ObjectId().toString(),
});

const mockDevice = (
  projectId: string,
  providerId: string,
  userId: string,
): CreateDeviceDto => ({
  projectId,
  userId,
  providerId,
  deviceToken: faker.string.alphanumeric(),
  platform: faker.helpers.arrayElement(["iOS", "Android", "HarmonyOS"]),
  deviceModel: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Load project middleware (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let user: User;
  let namespace: Namespace;
  let jwtService: JwtService;
  let superUser: string;
  let partner: Partner;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-load-project-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());
    app.useGlobalInterceptors(new ByWhoInterceptor());
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);

    superUser = new Types.ObjectId().toString();
    token = jwtService.sign(
      {
        ...defaultJwtpayload,
        super: true,
      },
      {
        expiresIn: "10s",
        subject: superUser,
      },
    );

    client.setConfig({
      baseUrl: settings.auth.endpoint,
      headers: { Authorization: `Bearer ${token}` },
    });

    try {
      namespace = (
        await getNamespace({
          path: { namespaceIdOrNs: ns },
        })
      )?.data;
    } catch (error) {}
    if (!namespace) {
      namespace = (
        await createNamespace({
          body: {
            name: "push",
            key: ns,
          },
        })
      )?.data;
    }

    const mockUser: CreateUserDto = {
      username: faker.internet.userName(),
      password: "Hai12345",
      roles: ["sys:root"],
      ns,
    };
    const userResp = await createUser({ body: mockUser });
    user = userResp.data;
    const loginResp = await login({
      body: {
        login: mockUser.username!,
        password: mockUser.password!,
        scope: ns,
      },
    });
    token = loginResp.data.token;

    try {
      partner = (
        await getPartner({
          path: { searchCriteria: `loginNsKey:${ns}` },
        })
      )?.data;
    } catch (error) {}

    if (!partner) {
      partner = (
        await createPartner({
          body: {
            name: "push",
            loginNsKey: ns,
            loginEmailDomain: "push-load@test.com",
          },
        })
      )?.data;
    }
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db!.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("should load project middleware", async () => {
    // Create project1
    let resp = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("project1"))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const project1 = resp.body as Project;

    // Create project2
    resp = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("project2"))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const project2 = resp.body as Project;

    // Delete project2
    await request(app.getHttpServer())
      .delete(`/projects/${project2.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 测试provider接口

    // Create provider 404
    await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(new ObjectId().toString()))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create provider 400
    await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(project2.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create provider1
    resp = await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(project1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const provider1 = resp.body as Provider;

    // Update provider 404
    await request(app.getHttpServer())
      .patch(`/providers/${provider1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Update provider 400
    await request(app.getHttpServer())
      .patch(`/providers/${provider1.id}`)
      .send({ projectId: project2.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 测试channel接口

    // Create channel 404
    await request(app.getHttpServer())
      .post("/channels")
      .send(
        mockChannel(new ObjectId().toString(), MessageChannel.APP_PUSH, [
          provider1.id,
        ]),
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create channel 400
    await request(app.getHttpServer())
      .post("/channels")
      .send(mockChannel(project2.id, MessageChannel.APP_PUSH, [provider1.id]))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create channel1
    resp = await request(app.getHttpServer())
      .post("/channels")
      .send(mockChannel(project1.id, MessageChannel.APP_PUSH, [provider1.id]))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const channel1 = resp.body as Channel;

    // Update channel 404
    await request(app.getHttpServer())
      .patch(`/channels/${channel1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Update channel 400
    await request(app.getHttpServer())
      .patch(`/channels/${channel1.id}`)
      .send({ projectId: project2.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 测试recipient接口

    // Create recipient 404
    await request(app.getHttpServer())
      .post("/recipients")
      .send(mockRecipient(new ObjectId().toString(), user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create recipient 400
    await request(app.getHttpServer())
      .post("/recipients")
      .send(mockRecipient(project2.id, user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create recipient1
    resp = await request(app.getHttpServer())
      .post("/recipients")
      .send(mockRecipient(project1.id, user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const recipient1 = resp.body as Recipient;

    // Update recipient 404
    await request(app.getHttpServer())
      .patch(`/recipients/${recipient1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Update recipient 400
    await request(app.getHttpServer())
      .patch(`/recipients/${recipient1.id}`)
      .send({ projectId: project2.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 测试smsTemplate接口

    // Create smsTemplate 404
    await request(app.getHttpServer())
      .post("/sms-templates")
      .send(mockSMSTemplate(new ObjectId().toString(), provider1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create smsTemplate 400
    await request(app.getHttpServer())
      .post("/sms-templates")
      .send(mockSMSTemplate(project2.id, provider1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create smsTemplate1
    resp = await request(app.getHttpServer())
      .post("/sms-templates")
      .send(mockSMSTemplate(project1.id, provider1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const smsTemplate1 = resp.body as SMSTemplate;

    // Update smsTemplate 404
    await request(app.getHttpServer())
      .patch(`/sms-templates/${smsTemplate1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Update smsTemplate 400
    await request(app.getHttpServer())
      .patch(`/sms-templates/${smsTemplate1.id}`)
      .send({ projectId: project2.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // 测试message接口

    // Create message 404
    await request(app.getHttpServer())
      .post("/messages")
      .send(mockMessage(new ObjectId().toString(), channel1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create message 400
    await request(app.getHttpServer())
      .post("/messages")
      .send(mockMessage(project2.id, channel1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create message1
    resp = await request(app.getHttpServer())
      .post("/messages")
      .send(mockMessage(project1.id, channel1.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const message1 = resp.body as Message;

    // Update message 404
    await request(app.getHttpServer())
      .patch(`/messages/${message1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 测试deliveryRecord接口

    // Create deliveryRecord 404
    await request(app.getHttpServer())
      .post("/delivery-records")
      .send(
        mockDeliveryRecord(
          new ObjectId().toString(),
          message1.id,
          provider1.id,
          recipient1.id,
          user.id,
        ),
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create deliveryRecord1
    resp = await request(app.getHttpServer())
      .post("/delivery-records")
      .send(
        mockDeliveryRecord(
          project1.id,
          message1.id,
          provider1.id,
          recipient1.id,
          user.id,
        ),
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const deliveryRecord1 = resp.body as DeliveryRecord;

    // Update deliveryRecord 404
    await request(app.getHttpServer())
      .patch(`/delivery-records/${deliveryRecord1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // 测试device接口

    // Create device 404
    await request(app.getHttpServer())
      .post("/devices")
      .send(mockDevice(new ObjectId().toString(), provider1.id, user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Create device 400
    await request(app.getHttpServer())
      .post("/devices")
      .send(mockDevice(project2.id, provider1.id, user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // Create device1
    resp = await request(app.getHttpServer())
      .post("/devices")
      .send(mockDevice(project1.id, provider1.id, user.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const device1 = resp.body as Device;

    // Update device 404
    await request(app.getHttpServer())
      .patch(`/devices/${device1.id}`)
      .send({ projectId: new ObjectId().toString() })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    // Update device 400
    await request(app.getHttpServer())
      .patch(`/devices/${device1.id}`)
      .send({ projectId: project2.id })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
  });
});

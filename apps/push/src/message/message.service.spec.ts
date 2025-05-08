import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser, listUsers, ListUsersData } from "@haivivi/auth-sdk-ts-fetch";
import { getPartner } from "@haivivi/portal-sdk-ts-fetch";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { ChannelService } from "src/channel/channel.service";
import { CreateChannelDto } from "src/channel/dto/create-channel.dto";
import {
  Channel,
  ChannelSchema,
  ChannelStatus,
} from "src/channel/entities/channel.entity";
import { settings } from "src/config";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryStatus,
  DeliveryRecordSchema,
} from "src/delivery-record/entities/delivery-record.entity";
import {
  Message,
  MessageChannel,
  MessagePushActionEnum,
  MessageSchema,
  MessageStatus,
} from "src/message/entities/message.entity";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from "src/project/entities/project.entity";
import { ProjectService } from "src/project/project.service";
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import {
  Provider,
  ProviderSchema,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import {
  Recipient,
  RecipientSchema,
} from "src/recipient/entities/recipient.entity";
import { RecipientService } from "src/recipient/recipient.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import { MessageService } from "./message.service";

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: "haivivi.cn",
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockUsers = [
  {
    id: new ObjectId().toString(),
  },
  {
    id: new ObjectId().toString(),
  },
];

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  listUsers: jest.fn(),
}));

jest.mock("@haivivi/portal-sdk-ts-fetch", () => ({
  getPartner: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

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
  deviceId: new ObjectId().toString(),
  platform: "iOS",
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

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

describe("MessageService", () => {
  let messageService: MessageService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let deliveryRecordService: DeliveryRecordService;
  let channelService: ChannelService;
  let recipientService: RecipientService;
  let mongoConnection: Connection;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let deliveryRecordModel: Model<DeliveryRecord>;
  let channelModel: Model<Channel>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    messageModel = mongoConnection.model<Message>(Message.name, MessageSchema);
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );
    deliveryRecordModel = mongoConnection.model<DeliveryRecord>(
      DeliveryRecord.name,
      DeliveryRecordSchema,
    );
    channelModel = mongoConnection.model<Channel>(Channel.name, ChannelSchema);
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        ProviderService,
        {
          provide: getModelToken(Provider.name),
          useValue: providerModel,
        },
        DeliveryRecordService,
        {
          provide: getModelToken(DeliveryRecord.name),
          useValue: deliveryRecordModel,
        },
        MessageService,
        {
          provide: getModelToken(Message.name),
          useValue: messageModel,
        },
        DeliveryRecordService,
        {
          provide: getModelToken(DeliveryRecord.name),
          useValue: deliveryRecordModel,
        },
        ProviderService,
        {
          provide: getModelToken(Provider.name),
          useValue: providerModel,
        },
        ChannelService,
        {
          provide: getModelToken(Channel.name),
          useValue: channelModel,
        },
        RecipientService,
        {
          provide: getModelToken(Recipient.name),
          useValue: recipientModel,
        },
        SMSTemplateService,
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
      ],
    }).compile();

    messageService = module.get<MessageService>(MessageService);
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);
    deliveryRecordService = module.get<DeliveryRecordService>(
      DeliveryRecordService,
    );
    channelService = module.get<ChannelService>(ChannelService);
    recipientService = module.get<RecipientService>(RecipientService);

    (listUsers as jest.Mock).mockImplementation((dto: ListUsersData) => {
      const limit = dto.query?._limit || 10;
      const offset = dto.query?._offset || 0;
      return Promise.resolve({
        data: mockUsers.slice(offset, offset + limit),
        response: {
          status: 200,
        },
      });
    });

    (getUser as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });

    (getProjectGear as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });

    (getPartner as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });
  });

  // 所有测试完成后清理数据库连接
  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  // 每个测试用例后清理数据
  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  // 验证服务和模型是否正确定义
  it("should be defined", () => {
    expect(messageModel).toBeDefined();
    expect(messageService).toBeDefined();
  });

  describe("createMessage", () => {
    it("should create a message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const toBeCreated = mockMessage(project.id, appPushChannel.id);
      const message = await messageService.create(toBeCreated);

      const { contents, projectId, ...rest } = toBeCreated;
      expect(message).toMatchObject(rest);
      expect(message.contents!.appPush?.languageItems).toHaveLength(1);
      expect(message!.contents!.appPush?.channel.id).toEqual(
        contents!.appPush!.channelId,
      );
      expect(message.project.id).toBe(projectId);
    });

    it("should create a message and publish", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const toBeCreated = mockMessage(project.id, appPushChannel.id);
      const message = await messageService.create({
        ...toBeCreated,
        publish: true,
      });
      const published = await messageService.publish(message);

      expect(published!.status).toBe(MessageStatus.PENDING);
    });
  });

  describe("updateMessage", () => {
    it("should update a message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const toBeCreated = mockMessage(project.id, appPushChannel.id);
      const message = await messageService.create(toBeCreated);
      const updateDto: UpdateMessageDto = {
        title: "title",
        updateBy: new ObjectId().toString(),
      };
      const updated = await messageService.update(message.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.title).toBe(updateDto.title);
    });

    it("should update a message and publish", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const toBeCreated = mockMessage(project.id, appPushChannel.id);
      const message = await messageService.create(toBeCreated);
      const updateDto: UpdateMessageDto = {
        title: "title",
        updateBy: new ObjectId().toString(),
        publish: true,
      };
      const updated = await messageService.update(message.id, updateDto);
      const published = await messageService.publish(updated!);

      expect(published!.status).toBe(MessageStatus.PENDING);
    });
  });

  describe("listTitle", () => {
    it("should list title", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );

      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));

      const titles = await messageService.list({});
      expect(titles).toBeDefined();
      expect(titles).toHaveLength(3);
    });

    it("should list title include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const message1 = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );
      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));

      let messages = await messageService.list({});
      expect(messages).toBeDefined();
      expect(messages).toHaveLength(3);

      await messageService.delete(message1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      messages = await messageService.list({});
      expect(messages).toHaveLength(2);

      messages = await messageService.list({ withDeleted: true });
      expect(messages).toHaveLength(3);
    });

    it("should list message only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const message1 = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );
      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));

      let messages = await messageService.list({});
      expect(messages).toBeDefined();
      expect(messages).toHaveLength(3);

      await messageService.delete(message1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      messages = await messageService.list({});
      expect(messages).toHaveLength(2);

      messages = await messageService.list({ onlyDeleted: true });
      expect(messages).toHaveLength(1);
    });
  });

  describe("countMessage", () => {
    it("should count message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));
      await messageService.create(mockMessage(project.id, appPushChannel.id));

      const count = await messageService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getMessage", () => {
    it("should get a message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const created = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );

      const found = await messageService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent message", async () => {
      const found = await messageService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe("deleteMessage", () => {
    it("should delete a message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const message = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );
      await messageService.delete(message.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await messageModel.findById(message.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreMessage", () => {
    it("should restore message", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const message = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );
      await messageService.delete(message.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await messageModel.findById(message.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await messageService.restore(message.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });

  describe("recallMessage", () => {
    it("should recall a message and its delivery records", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const appPushChannel = await channelService.create(
        mockChannel(project.id, MessageChannel.APP_PUSH, [provider.id]),
      );
      const message = await messageService.create(
        mockMessage(project.id, appPushChannel.id),
      );

      const recipient = await recipientService.create(
        mockRecipient(project.id, mockUsers[0]!.id),
      );

      // 创建投递记录
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          mockUsers[0]!.id,
        ),
      );

      // 调用recall方法
      const recalled = await messageService.recall(message.id);

      // 验证消息状态已更新
      expect(recalled).toBeDefined();
      expect(recalled?.status).toBe(MessageStatus.RECALLED);

      // 验证投递记录状态已更新
      const updatedRecord = await deliveryRecordModel.findById(
        deliveryRecord.id,
      );
      expect(updatedRecord?.status).toBe(DeliveryStatus.RECALLED);
    });

    it("should throw NotFoundException when recalling non-existent message", async () => {
      const nonExistentId = new ObjectId().toString();
      await expect(messageService.recall(nonExistentId)).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "MESSAGE_NOT_FOUND",
          }),
        }),
      );
    });
  });
});

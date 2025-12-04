import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { JOB_SEND_MESSAGE } from "src/config/constants";
import { DeviceService } from "src/device/device.service";
import { CreateMessageDto } from "src/message/dto/create-message.dto";
import { SuggestTagsDto } from "src/message/dto/suggest-tags.dto";
import {
  ChannelType,
  Message,
  MessageChannelConfig,
  MessageSchema,
} from "src/message/entities/message.entity";
import { MessageService } from "src/message/message.service";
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
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import {
  Recipient,
  RecipientDocument,
  RecipientSchema,
} from "src/recipient/entities/recipient.entity";
import { RecipientService } from "src/recipient/recipient.service";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { DeliveryRecordService } from "../../delivery-record/delivery-record.service";
import {
  DeliveryRecord,
  DeliveryRecordSchema,
} from "../../delivery-record/entities/delivery-record.entity";

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.company.name(),
  icon: faker.internet.emoji(),
  description: faker.lorem.sentence(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockProvider = (
  project: string,
  type: ProviderType = ProviderType.ALIYUN,
): CreateProviderDto => ({
  project,
  name: faker.company.name(),
  type: type,
  key: faker.string.alphanumeric({ length: 16 }),
  channelConfig: {
    email: {
      enabled: true,
      outbox: faker.internet.email(),
    },
  },
  createBy: new ObjectId().toString(),
});

const mockRecipient = (
  project: string,
  userId?: string,
): CreateRecipientDto => ({
  userId: userId || new ObjectId().toString(),
  project,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  createBy: new ObjectId().toString(),
});

const createSmsChannelConfig = (templateId: string, signatureId: string) => ({
  channelType: ChannelType.SMS,
  language: "zh",
  smsTemplateId: templateId,
  signatureId,
});

const mockMessage = (
  project: string,
  channelConfig: MessageChannelConfig[],
  publish: boolean,
  recipients?: string[],
  tags?: string[],
): CreateMessageDto => ({
  title: faker.lorem.sentence(),
  tags: tags || [faker.word.noun()],
  recipient: recipients || [],
  channelConfig,
  expiresAt: dayjs().add(3, "d").toDate(),
  scheduledAt: dayjs().add(1, "d").toDate(),
  project,
  publish: publish,
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("MessageService - Common", () => {
  let messageService: MessageService;
  let recipientService: RecipientService;
  let mongoConnection: Connection;
  let deliveryRecordModel: Model<DeliveryRecord>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let messageModel: Model<Message>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-test-${Date.now()}`;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    deliveryRecordModel = mongoConnection.model<DeliveryRecord>(
      DeliveryRecord.name,
      DeliveryRecordSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    messageModel = mongoConnection.model<Message>(Message.name, MessageSchema);
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );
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
        {
          provide: SMSSignatureService,
          useValue: {},
        },
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: DeviceService,
          useValue: {
            getMostActiveDeviceByUserId: jest.fn(),
          },
        },
      ],
    }).compile();

    messageService = module.get<MessageService>(MessageService);
    recipientService = module.get<RecipientService>(RecipientService);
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
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(messageModel).toBeDefined();
    expect(messageService).toBeDefined();
  });

  describe("checkRecipient", () => {
    let project: Project;
    let recipient: RecipientDocument;
    beforeEach(async () => {
      project = await projectModel.create(
        mockProject("check-recipient" + Date.now()),
      );
      recipient = await recipientModel.create(mockRecipient(project.id));
    });
    it("should validate recipients successfully", async () => {
      const recipientIds = [recipient.id];
      jest.spyOn(recipientService, "get").mockResolvedValue(recipient);
      await expect(
        messageService.checkRecipient(project.id, recipientIds),
      ).resolves.not.toThrow();
    });
    it("should validate empty recipients successfully", async () => {
      await expect(
        messageService.checkRecipient(project.id, []),
      ).resolves.not.toThrow();
    });
    it("should validate undefined recipients successfully", async () => {
      await expect(
        messageService.checkRecipient(project.id, undefined),
      ).resolves.not.toThrow();
    });
    it("should throw BadRequestException when recipient does not exist", async () => {
      const recipientIds = ["non-existent-id"];
      jest.spyOn(recipientService, "get").mockResolvedValue(null);
      await expect(
        messageService.checkRecipient(project.id, recipientIds),
      ).rejects.toThrow();
    });
    it("should throw BadRequestException when recipient does not belong to project", async () => {
      const project2 = await projectModel.create(
        mockProject("other-project" + Date.now()),
      );
      const recipient2 = await recipientModel.create(
        mockRecipient(project2.id),
      );
      const recipientIds = [recipient2.id];
      jest.spyOn(recipientService, "get").mockResolvedValue(recipient2);
      await expect(
        messageService.checkRecipient(project.id, recipientIds),
      ).rejects.toThrow();
    });
  });

  describe("matchRecipients", () => {
    let project: Project;
    let recipient1: RecipientDocument;
    let recipient2: RecipientDocument;
    beforeEach(async () => {
      project = await projectModel.create(
        mockProject("match-recipient" + Date.now()),
      );
      recipient1 = await recipientModel.create(
        mockRecipient(project.id, new ObjectId().toString()),
      );
      recipient2 = await recipientModel.create(
        mockRecipient(project.id, new ObjectId().toString()),
      );
    });
    it("should return all recipients when no specific recipients provided", async () => {
      jest
        .spyOn(recipientService, "getAllByProjectId")
        .mockResolvedValue([recipient1, recipient2]);
      const result = await messageService.matchRecipients(project.id);
      expect(result).toEqual([recipient1, recipient2]);
      expect(recipientService.getAllByProjectId).toHaveBeenCalledWith(
        project.id,
      );
    });
    it("should return specific recipients when provided", async () => {
      jest
        .spyOn(recipientService, "getByIds")
        .mockResolvedValue([recipient1, recipient2]);
      const recipientIds = [recipient1.id, recipient2.id];
      const result = await messageService.matchRecipients(
        project.id,
        recipientIds,
      );
      expect(result).toEqual([recipient1, recipient2]);
      expect(recipientService.getByIds).toHaveBeenCalledWith(recipientIds);
    });
  });

  describe("cheeckSendData", () => {
    let project: Project;
    let provider: Provider;
    let recipient: RecipientDocument;
    let message: Message;
    beforeEach(async () => {
      project = await projectModel.create(
        mockProject("check-send-data" + Date.now()),
      );
      provider = await providerModel.create(mockProvider(project.id));
      recipient = await recipientModel.create(mockRecipient(project.id));
      message = await messageModel.create(
        mockMessage(
          project.id,
          [createSmsChannelConfig("template-id", "signature-id")],
          false,
          [recipient.id],
        ),
      );
    });
    it("should validate send data successfully", async () => {
      const originalMatchProvider = messageService.matchProvider;
      messageService.matchProvider = jest
        .fn()
        .mockResolvedValue(new Map([[ChannelType.SMS, provider]]));
      const originalMatchRecipients = messageService.matchRecipients;
      messageService.matchRecipients = jest.fn().mockResolvedValue([recipient]);
      const originalCreateDeliveryRecords =
        messageService.createDeliveryRecords;
      messageService.createDeliveryRecords = jest.fn().mockResolvedValue([
        {
          projectId: project.id,
          messageId: message.id,
          userId: recipient.userId,
          recipientId: recipient.id,
          providerId: provider.id,
          channelType: ChannelType.SMS,
        },
      ]);
      await expect(
        messageService.cheeckSendData(message),
      ).resolves.not.toThrow();
      messageService.matchProvider = originalMatchProvider;
      messageService.matchRecipients = originalMatchRecipients;
      messageService.createDeliveryRecords = originalCreateDeliveryRecords;
    });
    it("should throw BadRequestException when no provider found", async () => {
      const originalMatchProvider = messageService.matchProvider;
      messageService.matchProvider = jest.fn().mockResolvedValue(new Map());
      const originalUpdateStatus = messageService.updateStatus;
      messageService.updateStatus = jest.fn();
      await expect(messageService.cheeckSendData(message)).rejects.toThrow();
      messageService.matchProvider = originalMatchProvider;
      messageService.updateStatus = originalUpdateStatus;
    });
  });

  describe("selectChannelConfigByLanguage", () => {
    const channelConfigs = [
      {
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: "中文标题",
        content: "中文内容",
      },
      {
        channelType: ChannelType.EMAIL,
        language: "en",
        title: "English Title",
        content: "English Content",
      },
      {
        channelType: ChannelType.SMS,
        language: "zh",
        smsTemplateId: "template1",
        signatureId: "signature1",
      },
    ];

    it("should return first config when no user languages provided", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        [],
        channelConfigs,
      );
      expect(result).toEqual(channelConfigs[0]);
    });

    it("should return matching config for user language", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        ["en"],
        channelConfigs,
      );
      expect(result).toEqual(channelConfigs[1]);
    });

    it("should return first config when no language match", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        ["ja"],
        channelConfigs,
      );
      expect(result).toEqual(channelConfigs[0]);
    });

    it("should return null when no configs for channel type", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.APPPUSH,
        ["zh"],
        channelConfigs,
      );
      expect(result).toBeNull();
    });

    it("should prioritize first language in user preferences", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        ["en", "zh"],
        channelConfigs,
      );
      expect(result).toEqual(channelConfigs[1]);
    });
  });

  describe("suggestTags", () => {
    let project1: Project;
    let project2: Project;
    let channelConfig: MessageChannelConfig[];

    beforeEach(async () => {
      project1 = await projectModel.create(
        mockProject("suggest-tags-project1-" + Date.now()),
      );
      project2 = await projectModel.create(
        mockProject("suggest-tags-project2-" + Date.now()),
      );
      channelConfig = [
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "Test Title",
          content: "Test Content",
        },
      ];
    });

    it("should return tags ordered by last used time (newest first)", async () => {
      // 创建测试消息，故意设置不同的创建时间
      const now = new Date();
      const hour1 = new Date(now.getTime() - 3600000); // 1小时前
      const hour2 = new Date(now.getTime() - 7200000); // 2小时前
      const hour3 = new Date(now.getTime() - 10800000); // 3小时前

      // 消息1：包含 tag1, tag2，创建时间最早
      await messageModel.create({
        ...mockMessage(project1.id, channelConfig, false, [], ["tag1", "tag2"]),
        createAt: hour3,
      });

      // 消息2：包含 tag2, tag3，创建时间中等
      await messageModel.create({
        ...mockMessage(project1.id, channelConfig, false, [], ["tag2", "tag3"]),
        createAt: hour2,
      });

      // 消息3：包含 tag1，创建时间最新
      await messageModel.create({
        ...mockMessage(project1.id, channelConfig, false, [], ["tag1"]),
        createAt: hour1,
      });

      // 消息4：无标签，应该不影响结果
      await messageModel.create({
        ...mockMessage(project1.id, channelConfig, false, [], []),
        createAt: now,
      });

      const queryDto: SuggestTagsDto = { project: project1.id };
      const result = await messageService.suggestTags(queryDto);

      // 期望结果：tag1最新(hour1), tag2、tag3其次(hour2)
      // tag2 和 tag3 有相同的 lastUsedAt，所以顺序可能不稳定
      expect(result).toHaveLength(3);
      expect(result[0]).toBe("tag1"); // tag1 应该在第一位
      expect(result.slice(1)).toEqual(expect.arrayContaining(["tag2", "tag3"]));
    });

    it("should filter by project and not return tags from other projects", async () => {
      // 项目1的消息
      await messageModel.create({
        ...mockMessage(
          project1.id,
          channelConfig,
          false,
          [],
          ["project1-tag1", "shared-tag"],
        ),
      });

      // 项目2的消息
      await messageModel.create({
        ...mockMessage(
          project2.id,
          channelConfig,
          false,
          [],
          ["project2-tag1", "shared-tag"],
        ),
      });

      const queryDto1: SuggestTagsDto = { project: project1.id };
      const result1 = await messageService.suggestTags(queryDto1);

      const queryDto2: SuggestTagsDto = { project: project2.id };
      const result2 = await messageService.suggestTags(queryDto2);

      expect(result1).toContain("project1-tag1");
      expect(result1).toContain("shared-tag");
      expect(result1).not.toContain("project2-tag1");

      expect(result2).toContain("project2-tag1");
      expect(result2).toContain("shared-tag");
      expect(result2).not.toContain("project1-tag1");
    });

    it("should return empty array when project has no messages with tags", async () => {
      const queryDto: SuggestTagsDto = { project: project1.id };
      const result = await messageService.suggestTags(queryDto);

      expect(result).toEqual([]);
    });
  });
});

import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { JOB_SEND_MESSAGE } from "src/config/constants";
import { DeviceService } from "src/device/device.service";
import { CreateMessageDto } from "src/message/dto/create-message.dto";
import {
  ChannelType,
  Message,
  MessageSchema,
  MessageStatus,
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
  ProviderType,
  Provider,
  ProviderSchema,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import {
  Recipient,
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

const mockProvider = (project: string): CreateProviderDto => ({
  project,
  name: faker.company.name(),
  type: ProviderType.ALIYUN,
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

const mockMessage = (project: string): CreateMessageDto => ({
  project,
  title: faker.lorem.sentence(),
  tags: [faker.word.noun()],
  recipient: [], // 空数组表示给项目下所有收件人发送
  channelConfig: [
    {
      channelType: ChannelType.EMAIL,
      language: faker.helpers.arrayElement(["zh", "en", "ja", "ko", "es"]),
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraph(),
    },
  ],
  publish: false, // false表示创建为DRAFT状态
  expiresAt: dayjs().add(3, "d").toDate(),
  scheduledAt: dayjs().add(1, "d").toDate(),
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("MessageService - EMAIL Channel", () => {
  let messageService: MessageService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let recipientService: RecipientService;
  let deliveryRecordService: DeliveryRecordService;
  let mongoConnection: Connection;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;
  let deliveryRecordModel: Model<DeliveryRecord>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-email-test-${Date.now()}`;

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
        RecipientService,
        {
          provide: getModelToken(Recipient.name),
          useValue: recipientModel,
        },
        DeliveryRecordService,
        {
          provide: getModelToken(DeliveryRecord.name),
          useValue: deliveryRecordModel,
        },
        SMSTemplateService,
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
        {
          provide: DeviceService,
          useValue: {
            getMostActiveDeviceByUserId: jest.fn(),
          },
        },
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: {
            add: jest.fn(),
          },
        },
        {
          provide: SMSSignatureService,
          useValue: {},
        },
        MessageService,
        {
          provide: getModelToken(Message.name),
          useValue: messageModel,
        },
      ],
    }).compile();

    messageService = module.get<MessageService>(MessageService);
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);
    recipientService = module.get<RecipientService>(RecipientService);
    deliveryRecordService = module.get<DeliveryRecordService>(
      DeliveryRecordService,
    );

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
    expect(messageService).toBeDefined();
  });

  describe("selectChannelConfigByLanguage - EMAIL", () => {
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
        smsTemplateId: "tid",
        signatureId: "sid",
      },
    ];

    it("should return first config if userLanguages is empty", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        [],
        channelConfigs,
      );
      expect(result).toEqual({
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: "中文标题",
        content: "中文内容",
      });
    });

    it("should return matched config by language priority", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        ["en", "zh"],
        channelConfigs,
      );
      expect(result).toEqual({
        channelType: ChannelType.EMAIL,
        language: "en",
        title: "English Title",
        content: "English Content",
      });
    });

    it("should return null if no config for channelType", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.APPPUSH,
        ["zh"],
        channelConfigs,
      );
      expect(result).toBeNull();
    });

    it("should return first config if no language matches", () => {
      const result = messageService.selectChannelConfigByLanguage(
        ChannelType.EMAIL,
        ["ja"],
        channelConfigs,
      );
      expect(result).toEqual({
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: "中文标题",
        content: "中文内容",
      });
    });
  });

  describe("checkChannelConfig - EMAIL", () => {
    it("should validate EMAIL channel configuration successfully", async () => {
      const project = await projectService.create(
        mockProject(`email-check-${Date.now()}`),
      );
      const channelConfig = [
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "测试标题",
          content: "测试内容",
        },
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).resolves.not.toThrow();
    });

    it("should throw ConflictException for duplicate EMAIL channel configuration", async () => {
      const project = await projectService.create(
        mockProject(`email-check-dup-${Date.now()}`),
      );
      const channelConfig = [
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "测试标题1",
          content: "测试内容1",
        },
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "测试标题2",
          content: "测试内容2",
        },
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow("Duplicate channel configuration");
    });
  });

  describe("matchProvider - EMAIL", () => {
    it("should match EMAIL provider by email type", async () => {
      const project = await projectService.create(
        mockProject(`email-match-${Date.now()}`),
      );
      const provider = await providerService.create(mockProvider(project.id));

      // Mock the providerService.getByEmailType method
      jest.spyOn(providerService, "getByEmailType").mockResolvedValue(provider);

      const channelConfig = [
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "测试标题",
          content: "测试内容",
        },
      ];
      const providerMap = await messageService.matchProvider(
        project.id,
        channelConfig,
      );
      expect(providerMap.get(ChannelType.EMAIL)).toBe(provider);
      expect(providerService.getByEmailType).toHaveBeenCalledWith(
        "email",
        project.id,
      );
    });

    it("should return null when no EMAIL provider found", async () => {
      const project = await projectService.create(
        mockProject(`email-match-null-${Date.now()}`),
      );

      // Mock the providerService.getByEmailType method to return null
      jest.spyOn(providerService, "getByEmailType").mockResolvedValue(null);

      const channelConfig = [
        {
          channelType: ChannelType.EMAIL,
          language: "zh",
          title: "测试标题",
          content: "测试内容",
        },
      ];
      const providerMap = await messageService.matchProvider(
        project.id,
        channelConfig,
      );
      expect(providerMap.get(ChannelType.EMAIL)).toBeNull();
    });
  });

  describe("matchRecipients - EMAIL", () => {
    it("should match recipients for EMAIL channel", async () => {
      const project = await projectService.create(
        mockProject(`email-recipients-${Date.now()}`),
      );
      const user1 = { id: new ObjectId().toString() };
      const user2 = { id: new ObjectId().toString() };
      const recipient1 = await recipientService.create(
        mockRecipient(project.id, user1.id),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project.id, user2.id),
      );

      const recipients = await messageService.matchRecipients(project.id, [
        recipient1.id,
        recipient2.id,
      ]);

      expect(recipients).toHaveLength(2);
      expect(recipients.map((r) => r.id)).toContain(recipient1.id);
      expect(recipients.map((r) => r.id)).toContain(recipient2.id);
    });

    it("should return empty array for non-existent recipient IDs", async () => {
      const project = await projectService.create(
        mockProject(`email-recipients-empty-${Date.now()}`),
      );

      const recipients = await messageService.matchRecipients(project.id, [
        new ObjectId().toString(),
      ]);

      expect(recipients).toHaveLength(0);
    });
  });

  describe("createDeliveryRecords - EMAIL", () => {
    it("should create delivery records for EMAIL recipients with email addresses", async () => {
      const project = await projectService.create(
        mockProject(`email-delivery-${Date.now()}`),
      );
      const provider = await providerService.create(mockProvider(project.id));
      const recipient = await recipientService.create(
        mockRecipient(project.id, new ObjectId().toString()),
      );

      // Mock the providerService.getByEmailType method
      jest.spyOn(providerService, "getByEmailType").mockResolvedValue(provider);

      const message = await messageService.create(mockMessage(project.id));

      const providerMap = new Map();
      providerMap.set(ChannelType.EMAIL, provider);

      const deliveryRecords = await messageService.createDeliveryRecords(
        message,
        providerMap,
        [recipient],
      );

      expect(deliveryRecords).toHaveLength(1);
      expect(deliveryRecords[0]).toMatchObject({
        projectId: project.id,
        messageId: message.id,
        userId: recipient.userId,
        recipientId: recipient.id,
        providerId: provider.id,
        channelType: ChannelType.EMAIL,
      });
    });

    it("should skip EMAIL delivery records for recipients without email addresses", async () => {
      const project = await projectService.create(
        mockProject(`email-delivery-noemail-${Date.now()}`),
      );
      const provider = await providerService.create(mockProvider(project.id));
      const recipient = await recipientService.create({
        ...mockRecipient(project.id, new ObjectId().toString()),
        email: "",
      });

      // Mock the providerService.getByEmailType method
      jest.spyOn(providerService, "getByEmailType").mockResolvedValue(provider);

      const message = await messageService.create(mockMessage(project.id));

      const providerMap = new Map();
      providerMap.set(ChannelType.EMAIL, provider);

      const deliveryRecords = await messageService.createDeliveryRecords(
        message,
        providerMap,
        [recipient],
      );

      expect(deliveryRecords).toHaveLength(0);
    });
  });

  describe("create - EMAIL", () => {
    it("should create EMAIL message successfully", async () => {
      const project = await projectService.create(
        mockProject(`email-create-${Date.now()}`),
      );
      const messageDto = mockMessage(project.id);

      const message = await messageService.create(messageDto);

      expect(message).toBeDefined();
      expect(message && message.project.id).toBe(project.id);
      expect(message.channelConfig).toHaveLength(1);
      expect(message.channelConfig[0]!.channelType).toBe(ChannelType.EMAIL);
      expect(message.messageStatus).toBe(MessageStatus.DRAFT);
    });

    it("should create EMAIL message with specific recipients", async () => {
      const project = await projectService.create(
        mockProject(`email-create-recipients-${Date.now()}`),
      );
      const recipient1 = await recipientService.create(
        mockRecipient(project.id, new ObjectId().toString()),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project.id, new ObjectId().toString()),
      );

      const messageDto = {
        ...mockMessage(project.id),
        recipient: [recipient1.id, recipient2.id],
      };

      const message = await messageService.create(messageDto);

      expect(message).toBeDefined();
      expect(message.recipient).toHaveLength(2);
      expect(message.recipient).toContain(recipient1.id);
      expect(message.recipient).toContain(recipient2.id);
    });
  });

  describe("send - EMAIL", () => {
    it("should send EMAIL message successfully", async () => {
      const project = await projectService.create(
        mockProject(`email-send-${Date.now()}`),
      );
      const provider = await providerService.create(mockProvider(project.id));

      // Mock the providerService.getByEmailType method
      jest.spyOn(providerService, "getByEmailType").mockResolvedValue(provider);

      const message = await messageService.create(mockMessage(project.id));

      // 将消息状态改为 PENDING 以便发送
      await messageService.updateStatus(message.id, MessageStatus.PENDING);

      // Mock the deliveryRecordService.batchCreate method
      jest
        .spyOn(deliveryRecordService, "batchCreate")
        .mockResolvedValue(undefined);

      const sentMessage = await messageService.send(message.id);
      expect(sentMessage).toBeDefined();
      expect(sentMessage.messageStatus).toBe(MessageStatus.PENDING);
    });
  });
});

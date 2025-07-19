import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser, listUsers } from "@haivivi/auth-sdk-ts-fetch";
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

import { DeliveryRecordService } from "./delivery-record.service";
import { CreateDeliveryRecordDto } from "./dto/create-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordSchema,
  DeliveryRecordStatus,
} from "./entities/delivery-record.entity";

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});
const mockProvider = (project: string): CreateProviderDto => ({
  project,
  name: faker.string.alphanumeric(),
  type: ProviderType.ALIYUN,
  key: faker.string.alphanumeric(8),
  channelConfig: {
    email: {
      enabled: true,
      outbox: faker.string.alphanumeric(),
    },
  },
  createBy: new ObjectId().toString(),
});

const mockRecipient = (
  project: string,
  userId: string,
): CreateRecipientDto => ({
  userId,
  project,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  createBy: new ObjectId().toString(),
});

const mockMessage = (project: string): CreateMessageDto => ({
  project,
  title: faker.string.alphanumeric(),
  tags: [faker.string.alphanumeric()],
  recipient: [], // 空数组表示给项目下所有收件人发送
  channelConfig: [
    {
      channelType: ChannelType.EMAIL,
      language: faker.helpers.arrayElement(["zh", "en", "ja", "ko", "es"]),
      title: faker.lorem.sentence(),
      content: faker.string.alphanumeric(),
    },
  ],
  publish: false, // false表示创建为DRAFT状态
  expiresAt: dayjs().add(3, "d").toDate(),
  scheduledAt: dayjs().add(1, "d").toDate(),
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
  status: DeliveryRecordStatus.PENDING,
  userId,
  recipientId,
  channelType: ChannelType.EMAIL,
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("DeliveryRecordService", () => {
  let deliveryRecordService: DeliveryRecordService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let messageService: MessageService;
  let recipientService: RecipientService;
  let mongoConnection: Connection;
  let deliveryRecordModel: Model<DeliveryRecord>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let messageModel: Model<Message>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-delivery-record-test`;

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

    deliveryRecordService = module.get<DeliveryRecordService>(
      DeliveryRecordService,
    );
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);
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
    expect(deliveryRecordModel).toBeDefined();
    expect(deliveryRecordService).toBeDefined();
  });

  describe("countDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient1: Recipient;
    let recipient2: Recipient;
    let recipient3: Recipient;
    let user1: { id: string };
    let user2: { id: string };
    let user3: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user1 = { id: new ObjectId().toString() };
      user2 = { id: new ObjectId().toString() };
      user3 = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user1, user2, user3],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`count-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient1 = await recipientService.create(
        mockRecipient(project.id, `${user1.id}-${timestamp}`),
      );
      recipient2 = await recipientService.create(
        mockRecipient(project.id, `${user2.id}-${timestamp}`),
      );
      recipient3 = await recipientService.create(
        mockRecipient(project.id, `${user3.id}-${timestamp}`),
      );
    });

    it("should count delivery record", async () => {
      await deliveryRecordService.batchCreate([
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient2.id,
          user2.id,
        ),
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient3.id,
          user3.id,
        ),
      ]);

      const count = await deliveryRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count with filters", async () => {
      await deliveryRecordService.batchCreate([
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient2.id,
          user2.id,
        ),
      ]);

      const count = await deliveryRecordService.count({
        project: project.id,
      });
      expect(count).toBe(2);
    });
  });

  describe("restoreDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`restore-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should restore a delivery record", async () => {
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );
      await deliveryRecordService.delete(deliveryRecord.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await deliveryRecordModel.findById(deliveryRecord.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await deliveryRecordService.restore(deliveryRecord.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should throw NotFoundException for non-existent record", async () => {
      await expect(
        deliveryRecordService.restore(new ObjectId().toString()),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERY_RECORD_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw PreconditionFailedException for non-deleted record", async () => {
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );

      await expect(
        deliveryRecordService.restore(deliveryRecord.id),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERY_RECORD_CANNOT_RESTORE",
          }),
        }),
      );
    });
  });

  describe("recallDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`recall-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should recall a delivery record", async () => {
      const deliveryRecord = await deliveryRecordService.create({
        ...mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
        status: DeliveryRecordStatus.SENDING,
      });

      const recalled = await deliveryRecordService.recall(deliveryRecord.id);
      expect(recalled).toBeDefined();
      expect(recalled?.status).toBe(DeliveryRecordStatus.REVOKED);
    });

    it("should throw NotFoundException when recalling non-existent delivery record", async () => {
      const nonExistentId = new ObjectId().toString();
      await expect(deliveryRecordService.recall(nonExistentId)).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERYRECORD_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw ConflictException when recalling non-SENDING record", async () => {
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );

      await expect(
        deliveryRecordService.recall(deliveryRecord.id),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERYRECORD_STATUS_INVALID",
          }),
        }),
      );
    });
  });

  describe("recallByMessageId", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient1: Recipient;
    let recipient2: Recipient;
    let user1: { id: string };
    let user2: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user1 = { id: new ObjectId().toString() };
      user2 = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user1, user2],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`recall-message-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient1 = await recipientService.create(
        mockRecipient(project.id, `${user1.id}-${timestamp}`),
      );
      recipient2 = await recipientService.create(
        mockRecipient(project.id, `${user2.id}-${timestamp}`),
      );
    });

    it("should recall all delivery records for a message", async () => {
      // 创建多个投递记录
      const deliveryRecord1 = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
      );
      const deliveryRecord2 = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient2.id,
          user2.id,
        ),
      );

      // 调用recallByMessageId
      const result = await deliveryRecordService.recallByMessageId(message.id);
      expect(result.modifiedCount).toBe(2);

      // 验证所有投递记录的状态都已更新
      const updatedRecord1 = await deliveryRecordModel.findById(
        deliveryRecord1.id,
      );
      const updatedRecord2 = await deliveryRecordModel.findById(
        deliveryRecord2.id,
      );

      expect(updatedRecord1?.status).toBe(DeliveryRecordStatus.REVOKED);
      expect(updatedRecord2?.status).toBe(DeliveryRecordStatus.REVOKED);
    });

    it("should handle message with no delivery records", async () => {
      // 调用recallByMessageId
      const result = await deliveryRecordService.recallByMessageId(message.id);
      expect(result.modifiedCount).toBe(0);
    });
  });

  describe("retryDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`retry-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should retry a failed delivery record", async () => {
      const deliveryRecord = await deliveryRecordService.create({
        ...mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
        status: DeliveryRecordStatus.FAILED,
      });

      const retried = await deliveryRecordService.retry(deliveryRecord.id);
      expect(retried).toBeDefined();
      expect(retried?.status).toBe(DeliveryRecordStatus.PENDING);
      expect(retried?.retryCount).toBe(1);
      expect(retried?.retryAt).toBeDefined();
    });

    it("should throw NotFoundException when retrying non-existent record", async () => {
      await expect(
        deliveryRecordService.retry(new ObjectId().toString()),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERYRECORD_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw ConflictException when retrying non-FAILED record", async () => {
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );

      await expect(
        deliveryRecordService.retry(deliveryRecord.id),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "DELIVERYRECORD_STATUS_INVALID",
          }),
        }),
      );
    });
  });

  describe("batchCreate", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient1: Recipient;
    let recipient2: Recipient;
    let user1: { id: string };
    let user2: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user1 = { id: new ObjectId().toString() };
      user2 = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user1, user2],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`batch-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient1 = await recipientService.create(
        mockRecipient(project.id, `${user1.id}-${timestamp}`),
      );
      recipient2 = await recipientService.create(
        mockRecipient(project.id, `${user2.id}-${timestamp}`),
      );
    });

    it("should batch create delivery records", async () => {
      const records = [
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient2.id,
          user2.id,
        ),
      ];

      await deliveryRecordService.batchCreate(records);

      const created = await deliveryRecordService.list({});
      expect(created).toHaveLength(2);
    });

    it("should batch update delivery records", async () => {
      // Create records first
      const records = [
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient2.id,
          user2.id,
        ),
      ];

      await deliveryRecordService.batchCreate(records);

      // Batch update
      const filter = { project: project.id };
      const updateDto = { status: DeliveryRecordStatus.SENT };

      await deliveryRecordService.batchUpdateDeliveryRecord(filter, updateDto);

      const updated = await deliveryRecordService.list({});
      expect(updated).toHaveLength(2);
      expect(updated.every((r) => r.status === DeliveryRecordStatus.SENT)).toBe(
        true,
      );
    });
  });

  describe("createDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`create-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should create a delivery record", async () => {
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider.id,
        recipient.id,
        user.id,
      );

      const created = await deliveryRecordService.create(deliveryRecordDto);

      expect(created).toBeDefined();
      expect(created.userId).toBe(deliveryRecordDto.userId);
      expect(created.channelType).toBe(deliveryRecordDto.channelType);
      expect(created.status).toBe(deliveryRecordDto.status);
      expect(created.project.id).toBe(project.id);
      expect(created.message.id).toBe(message.id);
      expect(created.recipient.id).toBe(recipient.id);
      expect(created.provider?.id).toBe(provider.id);
    });

    it("should throw NotFoundException when message not found", async () => {
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        new ObjectId().toString(),
        provider.id,
        recipient.id,
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "MESSAGE_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw NotFoundException when provider not found", async () => {
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        new ObjectId().toString(),
        recipient.id,
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "PROVIDER_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw NotFoundException when recipient not found", async () => {
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider.id,
        new ObjectId().toString(),
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "RECIPIENT_NOT_FOUND",
          }),
        }),
      );
    });

    it("should throw BadRequestException when project-message mismatch", async () => {
      const project2 = await projectService.create(
        mockProject(`create-test-2-${Date.now()}`),
      );
      const deliveryRecordDto = mockDeliveryRecord(
        project2.id,
        message.id,
        provider.id,
        recipient.id,
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "PROJECT_NOT_MATCH",
          }),
        }),
      );
    });

    it("should throw BadRequestException when project-provider mismatch", async () => {
      const project2 = await projectService.create(
        mockProject(`create-test-3-${Date.now()}`),
      );
      const provider2 = await providerService.create(mockProvider(project2.id));

      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider2.id,
        recipient.id,
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "PROJECT_NOT_MATCH",
          }),
        }),
      );
    });

    it("should throw BadRequestException when project-recipient mismatch", async () => {
      const project2 = await projectService.create(
        mockProject(`create-test-4-${Date.now()}`),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project2.id, `${user.id}-2-${Date.now()}`),
      );

      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider.id,
        recipient2.id,
        user.id,
      );

      await expect(
        deliveryRecordService.create(deliveryRecordDto),
      ).rejects.toThrow(
        expect.objectContaining({
          response: expect.objectContaining({
            code: "PROJECT_NOT_MATCH",
          }),
        }),
      );
    });
  });

  describe("sendDeliveryRecord", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`send-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should send a delivery record", async () => {
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );

      const sent = await deliveryRecordService.send(deliveryRecord.id);
      expect(sent).toBeDefined();
      expect(sent?.status).toBe(DeliveryRecordStatus.SENDING);
    });

    it("should return null when sending non-existent record", async () => {
      const sent = await deliveryRecordService.send(new ObjectId().toString());
      expect(sent).toBeNull();
    });
  });

  describe("collectMessageStatusByMessageId", () => {
    it("should return all zero when no records", async () => {
      const result =
        await deliveryRecordService.collectMessageStatusByMessageId(
          new ObjectId().toString(),
        );
      expect(result).toEqual({
        recipientCount: 0,
        sentCount: 0,
        deliveredCount: 0,
        readCount: 0,
        failedCount: 0,
      });
    });

    it("should correctly count sent/delivered/read/failed", async () => {
      // 构造一条消息和3个收件人
      const messageId = new ObjectId().toString();
      const recipientIds = [
        new ObjectId().toString(),
        new ObjectId().toString(),
        new ObjectId().toString(),
      ];
      // recipient1: SENT
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipientIds[0],
        status: DeliveryRecordStatus.SENT,
      });
      // recipient2: DELIVERED + FAILED
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipientIds[1],
        status: DeliveryRecordStatus.DELIVERED,
      });
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipientIds[1],
        status: DeliveryRecordStatus.FAILED,
      });
      // recipient3: 全部FAILED/EXPIRED/REVOKED
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipientIds[2],
        status: DeliveryRecordStatus.FAILED,
      });
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipientIds[2],
        status: DeliveryRecordStatus.EXPIRED,
      });
      // recipient4: READ
      const recipient4 = new ObjectId().toString();
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipient4,
        status: DeliveryRecordStatus.READ,
      });
      // recipient5: DELIVERED
      const recipient5 = new ObjectId().toString();
      await deliveryRecordModel.create({
        message: messageId,
        recipient: recipient5,
        status: DeliveryRecordStatus.DELIVERED,
      });

      const result =
        await deliveryRecordService.collectMessageStatusByMessageId(messageId);
      expect(result.recipientCount).toBe(5);
      expect(result.sentCount).toBe(4); // recipient1, recipient2, recipient4, recipient5
      expect(result.deliveredCount).toBe(3); // recipient2, recipient4, recipient5
      expect(result.readCount).toBe(1); // recipient4
      expect(result.failedCount).toBe(1); // recipient3
    });
  });

  describe("webhookPostmark", () => {
    let project: Project;
    let provider: Provider;
    let message: Message;
    let recipient: Recipient;
    let user: { id: string };

    beforeEach(async () => {
      const timestamp = Date.now();
      user = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`webhook-test-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      message = await messageService.create(mockMessage(project.id));
      recipient = await recipientService.create(
        mockRecipient(project.id, `${user.id}-${timestamp}`),
      );
    });

    it("should handle webhook with non-Open RecordType", async () => {
      const webhookDto = {
        MessageID: "non-open-record-type-message-id",
        RecordType: "Delivery",
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      // Should return early without doing anything
      const result = await deliveryRecordService.webhookPostmark(webhookDto);
      expect(result).toBeUndefined();
    });

    it("should handle webhook with FirstOpen false", async () => {
      const webhookDto = {
        MessageID: "first-open-false-message-id",
        RecordType: "Open",
        FirstOpen: false,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      // Should return early without doing anything
      const result = await deliveryRecordService.webhookPostmark(webhookDto);
      expect(result).toBeUndefined();
    });

    it("should handle webhook with invalid RecordType combination", async () => {
      const webhookDto = {
        MessageID: "invalid-combo-message-id",
        RecordType: "Click", // 这会在早期返回，不会查找记录
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      // Should return early without doing anything
      const result = await deliveryRecordService.webhookPostmark(webhookDto);
      expect(result).toBeUndefined();
    });

    it("should update delivery record status when webhook is valid", async () => {
      // Create a delivery record with providerMsgId
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          user.id,
        ),
      );

      const testMessageId = "test-message-id-123";

      // Update the record with a providerMsgId
      await deliveryRecordService.update(deliveryRecord.id, {
        providerMsgId: testMessageId,
      });

      // Mock the messageService.collectMessageStatus method
      const collectMessageStatusSpy = jest
        .spyOn(
          (deliveryRecordService as any).messageService,
          "collectMessageStatus",
        )
        .mockResolvedValue({});

      const webhookDto = {
        MessageID: testMessageId,
        RecordType: "Open",
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      await deliveryRecordService.webhookPostmark(webhookDto);

      // Verify the record was updated
      const updatedRecord = await deliveryRecordService.get(deliveryRecord.id);
      expect(updatedRecord?.status).toBe(DeliveryRecordStatus.READ);
      expect(updatedRecord?.readAt).toBeDefined();
      expect(updatedRecord?.deliveredAt).toBeDefined();

      // Verify collectMessageStatus was called
      expect(collectMessageStatusSpy).toHaveBeenCalledWith(message.id);

      collectMessageStatusSpy.mockRestore();
    });

    it("should log error when delivery record not found", async () => {
      const loggerSpy = jest.spyOn(
        (deliveryRecordService as any).logger,
        "error",
      );

      const webhookDto = {
        MessageID: "non-existent-message-id",
        RecordType: "Open",
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      await deliveryRecordService.webhookPostmark(webhookDto);

      expect(loggerSpy).toHaveBeenCalledWith(
        "[delivery record]: Postmark's webhook return wrong MessageID. Delivery record with providerMsgId=non-existent-message-id not found.",
      );

      loggerSpy.mockRestore();
    });
  });
});

import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { ConflictException } from "@nestjs/common";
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
import {
  SMSSignature,
  SMSSignatureSchema,
} from "src/sms-signature/entities/sms-signature.entity";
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
): CreateMessageDto => ({
  title: faker.lorem.sentence(),
  tags: [faker.word.noun()],
  recipient: recipients || [],
  channelConfig,
  expiresAt: dayjs().add(3, "d").toDate(),
  scheduledAt: dayjs().add(1, "d").toDate(),
  project,
  publish: publish,
});

const mockSMSTemplate = (project: string, provider: string) => ({
  project,
  provider,
  name: faker.lorem.words(3),
  content: faker.lorem.sentence(),
  type: "NOTIFICATION",
  createBy: new ObjectId().toString(),
});

const mockSmsSignature = (project: string, provider: string) => ({
  project,
  provider,
  name: faker.company.name(),
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("MessageService - SMS Channel", () => {
  let messageService: MessageService;
  let mongoConnection: Connection;
  let module: TestingModule;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;
  let smsSignatureModel: Model<SMSSignature>;

  let deliveryRecordModel: Model<DeliveryRecord>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-sms-test-${Date.now()}`;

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
    smsSignatureModel = mongoConnection.model<SMSSignature>(
      SMSSignature.name,
      SMSSignatureSchema,
    );

    module = await Test.createTestingModule({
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
        SMSSignatureService,
        {
          provide: getModelToken(SMSSignature.name),
          useValue: smsSignatureModel,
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
        MessageService,
        {
          provide: getModelToken(Message.name),
          useValue: messageModel,
        },
      ],
    }).compile();

    messageService = module.get<MessageService>(MessageService);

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
    if (mongoConnection) {
      await mongoConnection.dropDatabase();
      await mongoConnection.close();
    }
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
    jest.clearAllMocks();
  });

  describe("checkChannelConfig - SMS", () => {
    it("should validate SMS channel configuration successfully", async () => {
      const project = await projectModel.create(mockProject("sms-check-1"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignatureDoc = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider.id),
      );
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignatureDoc as any);
      const channelConfig = [
        createSmsChannelConfig(
          smsTemplate._id.toString(),
          smsSignatureDoc._id.toString(),
        ),
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).resolves.not.toThrow();
    });

    it("should throw ConflictException when SMS template does not belong to project", async () => {
      const project1 = await projectModel.create(mockProject("project1"));
      const project2 = await projectModel.create(mockProject("project2"));
      const provider = await providerModel.create(mockProvider(project2.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project2.id, provider.id),
      );
      const smsSignature = { id: "sigid-1" };

      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);

      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignature as any);

      const channelConfig = [
        createSmsChannelConfig(smsTemplate._id.toString(), smsSignature.id),
      ];

      await expect(
        messageService.checkChannelConfig(project1.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException when SMS signature does not exist", async () => {
      const project = await projectModel.create(mockProject("sms-check-2"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );

      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);

      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(null);

      const channelConfig = [
        createSmsChannelConfig(smsTemplate._id.toString(), "non-existent"),
      ];

      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException when SMS signature is deleted", async () => {
      const project = await projectModel.create(mockProject("sms-check-3"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignatureDoc = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider.id),
      );
      smsSignatureDoc.deleteAt = new Date();
      await smsSignatureDoc.save();
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignatureDoc as any);
      const channelConfig = [
        createSmsChannelConfig(
          smsTemplate._id.toString(),
          smsSignatureDoc._id.toString(),
        ),
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException when SMS signature name is empty", async () => {
      const project = await projectModel.create(mockProject("sms-check-4"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignatureDoc = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider.id),
      );
      smsSignatureDoc.name = "";
      await smsSignatureDoc.save();
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignatureDoc as any);
      const channelConfig = [
        createSmsChannelConfig(
          smsTemplate._id.toString(),
          smsSignatureDoc._id.toString(),
        ),
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException when SMS signature and template providers do not match", async () => {
      const project = await projectModel.create(mockProject("sms-check-5"));
      const provider1 = await providerModel.create(mockProvider(project.id));
      const provider2 = await providerModel.create(
        mockProvider(project.id, ProviderType.HUOSHANYUN),
      );
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider1.id),
      );
      const smsSignature = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider2.id),
      );
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignature as any);
      const channelConfig = [
        createSmsChannelConfig(
          smsTemplate._id.toString(),
          smsSignature._id.toString(),
        ),
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw ConflictException for duplicate SMS channel configuration", async () => {
      const project = await projectModel.create(mockProject("sms-check-dup"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignature = { id: "sigid-1" };

      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);

      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignature as any);

      const channelConfig = [
        createSmsChannelConfig(smsTemplate._id.toString(), smsSignature.id),
        createSmsChannelConfig(smsTemplate._id.toString(), smsSignature.id),
      ];

      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("matchProvider - SMS", () => {
    it("should match SMS provider by template ID", async () => {
      const project = await projectModel.create(mockProject("sms-match-1"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );

      const providerService = module.get<ProviderService>(ProviderService);
      jest
        .spyOn(providerService, "getByTemplateId")
        .mockResolvedValue(provider);

      const channelConfig = [
        createSmsChannelConfig(smsTemplate._id.toString(), "signature-id"),
      ];
      const providerMap = await messageService.matchProvider(
        project.id,
        channelConfig,
      );

      expect(providerMap.get(ChannelType.SMS)).toBe(provider);
      expect(providerService.getByTemplateId).toHaveBeenCalledWith(
        ChannelType.SMS,
        smsTemplate._id.toString(),
      );
    });

    it("should return null when no provider found for SMS template", async () => {
      const project = await projectModel.create(mockProject("sms-match-null"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider._id.toString()),
      );
      const providerService = module.get<ProviderService>(ProviderService);
      jest.spyOn(providerService, "getByTemplateId").mockResolvedValue(null);
      const channelConfig = [
        createSmsChannelConfig(smsTemplate._id.toString(), "signature-id"),
      ];
      const providerMap = await messageService.matchProvider(
        project.id,
        channelConfig,
      );
      expect(providerMap.get(ChannelType.SMS)).toBeNull();
    });
  });

  describe("createDeliveryRecords - SMS", () => {
    it("should create delivery records for SMS channel", async () => {
      const project = await projectModel.create(mockProject("sms-delivery-1"));
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignatureDoc = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider.id),
      );
      const recipients = [
        await recipientModel.create(mockRecipient(project.id)),
        await recipientModel.create(mockRecipient(project.id)),
      ];

      // Mock smsTemplateService.get and smsSignatureService.get for messageService.create
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignatureDoc as any);

      const message = await messageService.create(
        mockMessage(
          project.id,
          [
            createSmsChannelConfig(
              smsTemplate._id.toString(),
              smsSignatureDoc._id.toString(),
            ),
          ],
          false,
          recipients.map((r) => r.id),
        ),
      );

      const providerMap = new Map();
      providerMap.set(ChannelType.SMS, provider);

      const deliveryRecords = await messageService.createDeliveryRecords(
        message,
        providerMap,
        recipients,
      );

      expect(deliveryRecords).toHaveLength(2);
      expect(deliveryRecords[0]?.channelType).toBe(ChannelType.SMS);
      expect(deliveryRecords[0]!.recipientId).toBe(recipients[0]!.id);
      expect(deliveryRecords[1]!.recipientId).toBe(recipients[1]!.id);
    });

    it("should not create delivery records when no SMS provider", async () => {
      const project = await projectModel.create(
        mockProject("sms-delivery-null"),
      );
      const provider = await providerModel.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateModel.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const smsSignatureDoc = await smsSignatureModel.create(
        mockSmsSignature(project.id, provider.id),
      );
      const recipients = [
        await recipientModel.create(mockRecipient(project.id)),
        await recipientModel.create(mockRecipient(project.id)),
      ];

      // Mock smsTemplateService.get and smsSignatureService.get for messageService.create
      const smsTemplateService =
        module.get<SMSTemplateService>(SMSTemplateService);
      const smsSignatureService =
        module.get<SMSSignatureService>(SMSSignatureService);
      jest
        .spyOn(smsTemplateService, "get")
        .mockResolvedValue(smsTemplate as any);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(smsSignatureDoc as any);

      const message = await messageService.create(
        mockMessage(
          project.id,
          [
            createSmsChannelConfig(
              smsTemplate._id.toString(),
              smsSignatureDoc._id.toString(),
            ),
          ],
          false,
          recipients.map((r) => r.id),
        ),
      );

      const providerMap = new Map();
      providerMap.set(ChannelType.SMS, null);

      const deliveryRecords = await messageService.createDeliveryRecords(
        message,
        providerMap,
        recipients,
      );

      expect(deliveryRecords).toHaveLength(0);
    });
  });
});

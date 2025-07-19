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
import {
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

const createInSiteChannelConfig = () => ({
  channelType: ChannelType.INSITE,
  language: "zh",
  title: faker.lorem.sentence(),
  content: faker.lorem.paragraph(),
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

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("MessageService - INSITE Channel", () => {
  let messageService: MessageService;
  let mongoConnection: Connection;
  let module: TestingModule;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let recipientModel: Model<Recipient>;
  let deliveryRecordModel: Model<DeliveryRecord>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-insite-test-${Date.now()}`;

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
          useValue: mongoConnection.model<SMSTemplate>(
            SMSTemplate.name,
            SMSTemplateSchema,
          ),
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
    jest.clearAllMocks();
  });

  describe("checkChannelConfig - InSite", () => {
    it("should validate INSITE channel configuration successfully", async () => {
      const project = await projectModel.create(mockProject("insite-check-1"));
      const channelConfig = [createInSiteChannelConfig()];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).resolves.not.toThrow();
    });

    it("should throw ConflictException for duplicate INSITE channel configuration", async () => {
      const project = await projectModel.create(mockProject("insite-check-2"));
      const channelConfig = [
        createInSiteChannelConfig(),
        createInSiteChannelConfig(),
      ];
      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).rejects.toThrow();
    });
  });

  describe("matchProvider - InSite", () => {
    it("should return null for INSITE provider", async () => {
      const project = await projectModel.create(mockProject("insite-match-1"));
      const channelConfig = [createInSiteChannelConfig()];
      const providerMap = await messageService.matchProvider(
        project.id,
        channelConfig,
      );
      expect(providerMap.get(ChannelType.INSITE)).toBeNull();
    });
  });

  describe("createDeliveryRecords - InSite", () => {
    it("should create delivery records for INSITE recipients without provider", async () => {
      const project = await projectModel.create(
        mockProject("insite-delivery-1"),
      );
      const recipient = await recipientModel.create(mockRecipient(project.id));
      const message = await messageService.create(
        mockMessage(project.id, [createInSiteChannelConfig()], false, [
          recipient.id,
        ]),
      );
      const providerMap = new Map();
      providerMap.set(ChannelType.INSITE, null);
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
        providerId: "",
        channelType: ChannelType.INSITE,
      });
    });

    it("should create delivery records for INSITE recipients regardless of contact info", async () => {
      const project = await projectModel.create(
        mockProject("insite-delivery-2"),
      );
      const recipient = await recipientModel.create({
        ...mockRecipient(project.id),
        email: "",
        phone: "",
      });
      const message = await messageService.create(
        mockMessage(project.id, [createInSiteChannelConfig()], false, [
          recipient.id,
        ]),
      );
      const providerMap = new Map();
      providerMap.set(ChannelType.INSITE, null);
      const deliveryRecords = await messageService.createDeliveryRecords(
        message,
        providerMap,
        [recipient],
      );
      expect(deliveryRecords).toHaveLength(1);
      expect(deliveryRecords[0]!.channelType).toBe(ChannelType.INSITE);
    });
  });
});

import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser, listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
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
import { JOB_SEND_MESSAGE } from "src/config/constants";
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
import { ResetPeriod } from "src/provider/entities/channel-config/base-channel-config.entity";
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

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const signature = "12345678";
const mockProvider = (project: string): CreateProviderDto => ({
  project,
  name: faker.string.alphanumeric(),
  type: ProviderType.ALIYUN,
  code: faker.string.alphanumeric(),
  channelConfig: {
    sms: {
      enabled: true,
      limit: 100,
      reset: ResetPeriod.NEVER,
      signatures: [signature],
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

const mockChannel = (
  projectId: string,
  type: ChannelType,
  providerIds: string[],
): CreateChannelDto => ({
  projectId,
  providerIds,
  status: ChannelStatus.ACTIVE,
  type,
  name: faker.string.uuid(),
  createBy: new ObjectId().toString(),
});

const mockMessage = (projectId: string): CreateMessageDto => ({
  projectId,
  title: faker.string.alphanumeric(),
  tags: [faker.string.alphanumeric()],
  recipient: [], // 空数组表示给项目下所有收件人发送
  channelConfig: [
    {
      channelType: ChannelType.SMS,
      smsTemplateId: new ObjectId().toString(),
      signature: signature,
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
  createBy: new ObjectId().toString(),
});

// Simple mock functions following gear.e2e-spec.ts pattern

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
  let channelService: ChannelService;
  let recipientService: RecipientService;
  let mongoConnection: Connection;
  let deliveryRecordModel: Model<DeliveryRecord>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let messageModel: Model<Message>;
  let channelModel: Model<Channel>;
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
    channelModel = mongoConnection.model<Channel>(Channel.name, ChannelSchema);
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
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: {
            add: jest.fn(),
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
    channelService = module.get<ChannelService>(ChannelService);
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
    // Mock will be updated in each test's beforeEach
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

  describe("listDeliveryRecord", () => {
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
      // Generate unique data for each test run like gear.e2e-spec.ts
      const timestamp = Date.now();
      user1 = { id: new ObjectId().toString() };
      user2 = { id: new ObjectId().toString() };
      user3 = { id: new ObjectId().toString() };

      (listUsers as jest.Mock).mockResolvedValue({
        data: [user1, user2, user3],
        response: { status: 200 },
      });

      project = await projectService.create(
        mockProject(`test-key-${timestamp}`),
      );
      provider = await providerService.create(mockProvider(project.id));
      await channelService.create(
        mockChannel(project.id, ChannelType.SMS, [provider.id]),
      );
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

    it("should list delivery records", async () => {
      // Use batchCreate to bypass validation issues in tests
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

      const deliveryRecords = await deliveryRecordService.list({});
      expect(deliveryRecords).toBeDefined();
      expect(deliveryRecords).toHaveLength(3);

      const record = deliveryRecords[0]!;
      expect(record.project.id).toBe(project.id);
      expect(record.message.id).toBe(message.id);
      expect(record.recipient.id).toBeDefined();
      expect(record.provider.id).toBe(provider.id);
    });

    it("should filter by project", async () => {
      const project2 = await projectService.create(
        mockProject(`test-key-2-${Date.now()}`),
      );
      const provider2 = await providerService.create(mockProvider(project2.id));
      await channelService.create(
        mockChannel(project2.id, ChannelType.SMS, [provider2.id]),
      );
      const message2 = await messageService.create(mockMessage(project2.id));
      const recipient2_1 = await recipientService.create(
        mockRecipient(project2.id, user1.id),
      );

      await deliveryRecordService.batchCreate([
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient1.id,
          user1.id,
        ),
        mockDeliveryRecord(
          project2.id,
          message2.id,
          provider2.id,
          recipient2_1.id,
          user1.id,
        ),
      ]);

      const deliveryRecords = await deliveryRecordService.list({
        projectId: project.id,
      });
      expect(deliveryRecords).toHaveLength(1);
      expect(deliveryRecords[0]!.project.id).toBe(project.id);
    });

    it("should filter by status", async () => {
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

      // Get created records to update their status
      const allRecords = await deliveryRecordService.list({});
      const record1 = allRecords[0]!;
      const record2 = allRecords[1]!;

      await deliveryRecordService.update(record1.id, {
        status: DeliveryRecordStatus.SENT,
      });
      await deliveryRecordService.update(record2.id, {
        status: DeliveryRecordStatus.DELIVERED,
      });

      const deliveryRecords = await deliveryRecordService.list({
        status: [DeliveryRecordStatus.SENT, DeliveryRecordStatus.DELIVERED],
      });
      expect(deliveryRecords).toHaveLength(2);
      expect(
        deliveryRecords.every((r) =>
          [DeliveryRecordStatus.SENT, DeliveryRecordStatus.DELIVERED].includes(
            r.status,
          ),
        ),
      ).toBe(true);
    });

    it("should filter by userId", async () => {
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

      const deliveryRecords = await deliveryRecordService.list({
        userId: user1.id,
      });
      expect(deliveryRecords).toHaveLength(1);
      expect(deliveryRecords[0]!.userId).toBe(user1.id);
    });
  });
});

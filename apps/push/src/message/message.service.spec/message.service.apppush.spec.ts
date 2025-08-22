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
import { DevicePlatform } from "src/device/entities/device.entity";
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

const createAppPushChannelConfig = () => ({
  channelType: ChannelType.APPPUSH,
  language: "zh",
  title: faker.lorem.sentence(),
  content: faker.lorem.paragraph(),
  image: faker.image.url(),
  action: {
    type: "OPEN_APP",
    url: faker.internet.url(),
  },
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

const mockDevice = (userId: string, project: Project, provider: Provider) =>
  ({
    id: faker.database.mongodbObjectId(),
    userId,
    project,
    provider,
    platform: faker.helpers.arrayElement([
      DevicePlatform.IOS,
      DevicePlatform.ANDROID,
      DevicePlatform.HARMONYOS,
    ]),
    deviceToken: faker.string.alphanumeric({ length: 64 }),
    deviceModel: faker.helpers.arrayElement([
      "iPhone",
      "Samsung Galaxy",
      "Huawei Mate",
    ]),
    createBy: faker.database.mongodbObjectId(),
    save: jest.fn(),
    toObject: jest.fn(),
  }) as any;

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("MessageService - APPPUSH Channel", () => {
  let messageService: MessageService;
  let mongoConnection: Connection;
  let module: TestingModule;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let recipientModel: Model<Recipient>;
  let deliveryRecordModel: Model<DeliveryRecord>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-apppush-test-${Date.now()}`;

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

  it("should be defined", () => {
    expect(messageService).toBeDefined();
  });

  describe("checkChannelConfig - AppPush", () => {
    it("should validate APPPUSH channel configuration successfully", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      await providerModel.create(
        mockProvider(project.id, ProviderType.JIGUANG),
      );

      const channelConfig = [createAppPushChannelConfig()];

      await expect(
        messageService.checkChannelConfig(project.id, channelConfig),
      ).resolves.not.toThrow();
    });

    it("should validate APPPUSH channel configuration with empty title", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      const invalidChannelConfig = [
        {
          channelType: ChannelType.APPPUSH,
          language: "zh",
          title: "",
          content: faker.lorem.paragraph(),
        },
      ];

      // Note: Current implementation doesn't validate APPPUSH required fields
      // This test documents the current behavior
      await expect(
        messageService.checkChannelConfig(project.id, invalidChannelConfig),
      ).resolves.not.toThrow();
    });
  });

  describe("public - AppPush", () => {
    it("should publish APPPUSH message successfully", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      const provider = await providerModel.create(
        mockProvider(project.id, ProviderType.JIGUANG),
      );
      const recipient = await recipientModel.create(mockRecipient(project.id));

      const message = await messageModel.create(
        mockMessage(project.id, [createAppPushChannelConfig()], false),
      );

      const device = mockDevice(recipient.userId, project, provider);
      const deviceService = messageService[
        "deviceService"
      ] as jest.Mocked<DeviceService>;
      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(device);

      const providerService = messageService[
        "providerService"
      ] as jest.Mocked<ProviderService>;
      jest
        .spyOn(providerService, "getAppPushProviderByPlatform")
        .mockResolvedValue(provider);

      // Mock the public method dependencies
      jest.spyOn(messageService, "cheeckSendData").mockResolvedValue();
      jest.spyOn(messageService["sendMessageQueue"], "add").mockResolvedValue({
        id: "test-job-id",
        remove: jest.fn(),
      } as any);

      await expect(messageService.publish(message)).resolves.not.toThrow();
    });

    it("should handle APPPUSH message with multiple recipients", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      const provider = await providerModel.create(
        mockProvider(project.id, ProviderType.JIGUANG),
      );
      const recipient1 = await recipientModel.create(mockRecipient(project.id));
      const recipient2 = await recipientModel.create(mockRecipient(project.id));

      const message = await messageModel.create(
        mockMessage(project.id, [createAppPushChannelConfig()], false, [
          recipient1.id,
          recipient2.id,
        ]),
      );

      const device1 = mockDevice(recipient1.userId, project, provider);
      const device2 = mockDevice(recipient2.userId, project, provider);
      const deviceService = messageService[
        "deviceService"
      ] as jest.Mocked<DeviceService>;
      deviceService.getMostActiveDeviceByUserId
        .mockResolvedValueOnce(device1)
        .mockResolvedValueOnce(device2);

      const providerService = messageService[
        "providerService"
      ] as jest.Mocked<ProviderService>;
      jest
        .spyOn(providerService, "getAppPushProviderByPlatform")
        .mockResolvedValue(provider);

      // Mock the public method dependencies
      jest.spyOn(messageService, "cheeckSendData").mockResolvedValue();
      jest.spyOn(messageService["sendMessageQueue"], "add").mockResolvedValue({
        id: "test-job-id",
        remove: jest.fn(),
      } as any);

      await expect(messageService.publish(message)).resolves.not.toThrow();
    });

    it("should handle APPPUSH message with different platforms", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      const provider = await providerModel.create(
        mockProvider(project.id, ProviderType.JIGUANG),
      );
      const recipient = await recipientModel.create(mockRecipient(project.id));

      const message = await messageModel.create(
        mockMessage(project.id, [createAppPushChannelConfig()], false),
      );

      const iosDevice = mockDevice(recipient.userId, project, provider);
      iosDevice.platform = DevicePlatform.IOS;
      const deviceService = messageService[
        "deviceService"
      ] as jest.Mocked<DeviceService>;
      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(iosDevice);

      const providerService = messageService[
        "providerService"
      ] as jest.Mocked<ProviderService>;
      jest
        .spyOn(providerService, "getAppPushProviderByPlatform")
        .mockResolvedValue(provider);

      // Mock the public method dependencies
      jest.spyOn(messageService, "cheeckSendData").mockResolvedValue();
      jest.spyOn(messageService["sendMessageQueue"], "add").mockResolvedValue({
        id: "test-job-id",
        remove: jest.fn(),
      } as any);

      await expect(messageService.publish(message)).resolves.not.toThrow();
    });

    it("should handle APPPUSH message with no active device", async () => {
      const project = await projectModel.create(mockProject("test-project"));
      const provider = await providerModel.create(
        mockProvider(project.id, ProviderType.JIGUANG),
      );
      // const recipient = await recipientModel.create(mockRecipient(project.id));

      const message = await messageModel.create(
        mockMessage(project.id, [createAppPushChannelConfig()], false),
      );

      const deviceService = messageService[
        "deviceService"
      ] as jest.Mocked<DeviceService>;
      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(null);

      const providerService = messageService[
        "providerService"
      ] as jest.Mocked<ProviderService>;
      jest
        .spyOn(providerService, "getAppPushProviderByPlatform")
        .mockResolvedValue(provider);

      // Mock the public method dependencies
      jest.spyOn(messageService, "cheeckSendData").mockResolvedValue();
      jest.spyOn(messageService["sendMessageQueue"], "add").mockResolvedValue({
        id: "test-job-id",
        remove: jest.fn(),
      } as any);

      await expect(messageService.publish(message)).resolves.not.toThrow();
    });

    it("should handle APPPUSH message with no provider found", async () => {
      const project = await projectModel.create(mockProject("test-project"));

      const provider = await providerModel.create(mockProvider(project.id));
      const recipient = await recipientModel.create(mockRecipient(project.id));

      const message = await messageModel.create(
        mockMessage(project.id, [createAppPushChannelConfig()], false),
      );

      const device = mockDevice(recipient.userId, project, provider);
      const deviceService = messageService[
        "deviceService"
      ] as jest.Mocked<DeviceService>;
      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(device);

      const providerService = messageService[
        "providerService"
      ] as jest.Mocked<ProviderService>;
      jest
        .spyOn(providerService, "getAppPushProviderByPlatform")
        .mockResolvedValue(null);

      // Mock the public method dependencies
      jest.spyOn(messageService["sendMessageQueue"], "add").mockResolvedValue({
        id: "test-job-id",
        remove: jest.fn(),
      } as any);

      await expect(messageService.publish(message)).resolves.not.toThrow();
    });
  });
});

// import { faker } from "@faker-js/faker";
import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser, listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
// import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { ChannelService } from "src/channel/channel.service";
// import { CreateChannelDto } from "src/channel/dto/create-channel.dto";
import {
  Channel,
  ChannelSchema,
  // ChannelStatus,
} from "src/channel/entities/channel.entity";
import { settings } from "src/config";
import { JOB_SEND_MESSAGE } from "src/config/constants";
// import { CreateMessageDto } from "src/message/dto/create-message.dto";
import {
  Message,
  // ChannelType,
  MessageSchema,
} from "src/message/entities/message.entity";
import { MessageService } from "src/message/message.service";
// import { CreateProjectDto } from "src/project/dto/create-project.dto";
import {
  Project,
  ProjectSchema,
  // ProjectStatus,
} from "src/project/entities/project.entity";
import { ProjectService } from "src/project/project.service";
// import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
// import { ResetPeriod } from "src/provider/entities/channel-config/base-channel-config.entity";
import {
  Provider,
  ProviderSchema,
  // ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
// import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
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
// import { CreateDeliveryRecordDto } from "./dto/create-delivery-record.dto";
// import { UpdateDeliveryRecordDto } from "./dto/update-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordSchema,
  DeliveryRecordStatus,
} from "./entities/delivery-record.entity";

// const mockProject = (projectKey: string): CreateProjectDto => ({
//   projectKey,
//   name: faker.string.alphanumeric(),
//   icon: faker.string.alphanumeric(),
//   description: faker.string.alphanumeric(),
//   status: ProjectStatus.ENABLED,
//   createBy: new ObjectId().toString(),
// });

//const signature = "12345678";
// const mockProvider = (project: string): CreateProviderDto => ({
//   project,
//   name: faker.string.alphanumeric(),
//   type: ProviderType.ALIYUN,
//   code: faker.string.alphanumeric(),
//   channelConfig: {
//     sms: {
//       enabled: true,
//       limit: 100,
//       reset: ResetPeriod.NEVER,
//       signatures: [signature],
//     },
//   },
//   createBy: new ObjectId().toString(),
// });

const mockUsers = [
  {
    id: new ObjectId().toString(),
  },
  {
    id: new ObjectId().toString(),
  },
  {
    id: new ObjectId().toString(),
  },
];

// const mockRecipient = (
//   project: string,
//   userId: string,
// ): CreateRecipientDto => ({
//   userId,
//   project,
//   email: faker.internet.email(),
//   phone: faker.phone.number(),
//   createBy: new ObjectId().toString(),
// });

// const mockChannel = (
//   projectId: string,
//   type: ChannelType,
//   providerIds: string[],
// ): CreateChannelDto => ({
//   projectId,
//   providerIds,
//   status: ChannelStatus.ACTIVE,
//   type,
//   name: faker.string.uuid(),
//   createBy: new ObjectId().toString(),
// });

// const mockMessage = (projectId: string): CreateMessageDto => ({
//   projectId,
//   title: faker.string.alphanumeric(),
//   tags: [faker.string.alphanumeric()],
//   recipient: [], // 空数组表示给项目下所有收件人发送
//   channelConfig: [
//     {
//       channelType: ChannelType.SMS,
//       smsTemplateId: new ObjectId().toString(),
//       signature: signature,
//     },
//   ],
//   publish: false, // false表示创建为DRAFT状态
//   expiresAt: dayjs().add(3, "d").toDate(),
//   scheduledAt: dayjs().add(1, "d").toDate(),
// });

// const mockDeliveryRecord = (
//   projectId: string,
//   messageId: string,
//   providerId: string,
//   recipientId: string,
//   userId: string,
// ): CreateDeliveryRecordDto => ({
//   projectId,
//   providerId,
//   messageId,
//   status: DeliveryRecordStatus.PENDING,
//   userId,
//   recipientId,
//   createBy: new ObjectId().toString(),
// });

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

jest.mock("@haivivi/aiot-sdk-ts-fetch", () => ({
  getProjectGear: jest.fn(),
}));

describe("DeliveryRecordService", () => {
  let deliveryRecordService: DeliveryRecordService;
  // let projectService: ProjectService;
  // let providerService: ProviderService;
  // let messageService: MessageService;
  // let channelService: ChannelService;
  // let recipientService: RecipientService;
  let mongoConnection: Connection;
  let deliveryRecordModel: Model<DeliveryRecord>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let messageModel: Model<Message>;
  let channelModel: Model<Channel>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-delivery-record-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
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
    // projectService = module.get<ProjectService>(ProjectService);
    // providerService = module.get<ProviderService>(ProviderService);
    // messageService = module.get<MessageService>(MessageService);
    // channelService = module.get<ChannelService>(ChannelService);
    // recipientService = module.get<RecipientService>(RecipientService);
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
    (listUsers as jest.Mock).mockResolvedValue({
      data: mockUsers,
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
    expect(deliveryRecordModel).toBeDefined();
    expect(deliveryRecordService).toBeDefined();
  });

  // describe("createDeliveryRecord", () => {
  //   it("should create a delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.APP_PUSH, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const toBeCreated = mockDeliveryRecord(
  //       project.id,
  //       message.id,
  //       provider.id,
  //       recipient.id,
  //       mockUsers[0]!.id,
  //     );
  //     const deliveryRecord = await deliveryRecordService.create(toBeCreated);
  //     expect(deliveryRecord).toBeDefined();
  //     expect(deliveryRecord.project.id).toBe(toBeCreated.projectId);
  //     expect(deliveryRecord.userId).toBe(toBeCreated.userId);
  //     expect(deliveryRecord.status).toBe(toBeCreated.status);
  //   });
  // });

  /*   describe("updateDeliveryRecord", () => {
    it("should update a delivery record", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await channelService.create(
        mockChannel(project.id, ChannelType.APP_PUSH, [provider.id]),
      );
      const message = await messageService.create(mockMessage(project.id));
      const recipient = await recipientService.create(
        mockRecipient(project.id, mockUsers[0]!.id),
      );
      const deliveryRecord = await deliveryRecordService.create(
        mockDeliveryRecord(
          project.id,
          message.id,
          provider.id,
          recipient.id,
          mockUsers[0]!.id,
        ),
      );
      const updateDto: UpdateDeliveryRecordDto = {
        status: DeliveryRecordStatus.SENT,
      };
      const updated = await deliveryRecordService.update(
        deliveryRecord.id,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
    });
  }); */

  // describe("listDeliveryRecord", () => {
  //   it("should list delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient1 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const recipient2 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[1]!.id),
  //     );
  //     const recipient3 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[2]!.id),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient1.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient2.id,
  //         mockUsers[1]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient3.id,
  //         mockUsers[2]!.id,
  //       ),
  //     );

  //     const deliveryRecords = await deliveryRecordService.list({});
  //     expect(deliveryRecords).toBeDefined();
  //     expect(deliveryRecords).toHaveLength(3);
  //   });

  //   it("should list deliveryRecord include deleted", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient1 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const recipient2 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[1]!.id),
  //     );
  //     const recipient3 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[2]!.id),
  //     );
  //     const deliveryRecord1 = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient1.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient2.id,
  //         mockUsers[1]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient3.id,
  //         mockUsers[2]!.id,
  //       ),
  //     );

  //     let deliveryRecords = await deliveryRecordService.list({});
  //     expect(deliveryRecords).toBeDefined();
  //     expect(deliveryRecords).toHaveLength(3);

  //     await deliveryRecordService.delete(deliveryRecord1.id, {
  //       deleteAt: new Date(),
  //       deleteBy: new ObjectId().toString(),
  //     });
  //     deliveryRecords = await deliveryRecordService.list({});
  //     expect(deliveryRecords).toHaveLength(2);

  //     deliveryRecords = await deliveryRecordService.list({ withDeleted: true });
  //     expect(deliveryRecords).toHaveLength(3);
  //   });

  //   it("should list delivery record only deleted", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient1 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const recipient2 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[1]!.id),
  //     );
  //     const recipient3 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[2]!.id),
  //     );
  //     const deliveryRecord1 = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient1.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient2.id,
  //         mockUsers[1]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient3.id,
  //         mockUsers[2]!.id,
  //       ),
  //     );

  //     let deliveryRecords = await deliveryRecordService.list({});
  //     expect(deliveryRecords).toBeDefined();
  //     expect(deliveryRecords).toHaveLength(3);

  //     await deliveryRecordService.delete(deliveryRecord1.id, {
  //       deleteAt: new Date(),
  //       deleteBy: new ObjectId().toString(),
  //     });
  //     deliveryRecords = await deliveryRecordService.list({});
  //     expect(deliveryRecords).toHaveLength(2);

  //     deliveryRecords = await deliveryRecordService.list({ onlyDeleted: true });
  //     expect(deliveryRecords).toHaveLength(1);
  //   });
  // });

  // describe("countDeliveryRecord", () => {
  //   it("should count delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient1 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const recipient2 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[1]!.id),
  //     );
  //     const recipient3 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[2]!.id),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient1.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient2.id,
  //         mockUsers[1]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient3.id,
  //         mockUsers[2]!.id,
  //       ),
  //     );

  //     const count = await deliveryRecordService.count({});
  //     expect(count).toBeDefined();
  //     expect(count).toBe(3);
  //   });
  // });

  // describe("getDeliveryRecord", () => {
  //   it("should get a delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const created = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     const found = await deliveryRecordService.get(created.id);

  //     expect(found).toBeDefined();
  //     expect(found?.id).toBe(created.id);
  //   });

  //   it("should return null for non-existent delivery record", async () => {
  //     const found = await deliveryRecordService.get(
  //       faker.database.mongodbObjectId(),
  //     );
  //     expect(found).toBeNull();
  //   });
  // });

  // describe("deleteDeliveryRecord", () => {
  //   it("should delete a delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const deliveryRecord = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.delete(deliveryRecord.id, {
  //       deleteAt: new Date(),
  //       deleteBy: new ObjectId().toString(),
  //     });

  //     const deleted = await deliveryRecordModel.findById(deliveryRecord.id);
  //     expect(deleted?.deleteAt).toBeDefined();
  //   });
  // });

  // describe("restoreDeliveryRecord", () => {
  //   it("should restore a delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const deliveryRecord = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     await deliveryRecordService.delete(deliveryRecord.id, {
  //       deleteAt: new Date(),
  //       deleteBy: new ObjectId().toString(),
  //     });

  //     const deleted = await deliveryRecordModel.findById(deliveryRecord.id);
  //     expect(deleted?.deleteAt).toBeDefined();
  //     expect(deleted?.deleteBy).toBeDefined();

  //     const restored = await deliveryRecordService.restore(deliveryRecord.id);
  //     expect(restored).toBeDefined();
  //     expect(restored?.deleteAt).toBeUndefined();
  //     expect(restored?.deleteBy).toBeUndefined();
  //   });
  // });

  // describe("recallDeliveryRecord", () => {
  //   it("should recall a delivery record", async () => {
  //     const project = await projectService.create(mockProject("key"));

  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const deliveryRecord = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );

  //   const recalled = await deliveryRecordService.recall(deliveryRecord.id);
  //   expect(recalled).toBeDefined();
  //   expect(recalled?.status).toBe(DeliveryRecordStatus.REVOKED);
  // });

  //   it("should throw NotFoundException when recalling non-existent delivery record", async () => {
  //     const nonExistentId = new ObjectId().toString();
  //     await expect(deliveryRecordService.recall(nonExistentId)).rejects.toThrow(
  //       expect.objectContaining({
  //         response: expect.objectContaining({
  //           code: "DELIVERY_RECORD_NOT_FOUND",
  //         }),
  //       }),
  //     );
  //   });
  // });

  // describe("recallByMessageId", () => {
  //   it("should recall all delivery records for a message", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));
  //     const recipient1 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[0]!.id),
  //     );
  //     const recipient2 = await recipientService.create(
  //       mockRecipient(project.id, mockUsers[1]!.id),
  //     );

  //     // 创建多个投递记录
  //     const deliveryRecord1 = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient1.id,
  //         mockUsers[0]!.id,
  //       ),
  //     );
  //     const deliveryRecord2 = await deliveryRecordService.create(
  //       mockDeliveryRecord(
  //         project.id,
  //         message.id,
  //         provider.id,
  //         recipient2.id,
  //         mockUsers[1]!.id,
  //       ),
  //     );

  //     // 调用recallByMessageId
  //     const result = await deliveryRecordService.recallByMessageId(message.id);
  //     expect(result.modifiedCount).toBe(2);

  //     // 验证所有投递记录的状态都已更新
  //     const updatedRecord1 = await deliveryRecordModel.findById(
  //       deliveryRecord1.id,
  //     );
  //     const updatedRecord2 = await deliveryRecordModel.findById(
  //       deliveryRecord2.id,
  //     );

  //   expect(updatedRecord1?.status).toBe(DeliveryRecordStatus.REVOKED);
  //   expect(updatedRecord2?.status).toBe(DeliveryRecordStatus.REVOKED);
  // });

  //   it("should handle message with no delivery records", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     await channelService.create(
  //       mockChannel(project.id, ChannelType.SMS, [provider.id]),
  //     );
  //     const message = await messageService.create(mockMessage(project.id));

  //     // 调用recallByMessageId
  //     const result = await deliveryRecordService.recallByMessageId(message.id);
  //     expect(result.modifiedCount).toBe(0);
  //   });
  // });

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
});

import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection, Model, connect } from "mongoose";

import { settings } from "src/config";
import { JOB_SEND_MESSAGE } from "src/config/constants";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { Message } from "./entities/message.entity";
import { MessageService } from "./message.service";
import { DeliveryRecordService } from "../delivery-record/delivery-record.service";
import { DeviceService } from "../device/device.service";
import { ProviderService } from "../provider/provider.service";
import { RecipientService } from "../recipient/recipient.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-test`;
let mongoConnection: Connection;
describe("MessageService", () => {
  let service: MessageService;
  let messageModel: any;
  let deliveryRecordService: { collectMessageStatusByMessageId: jest.Mock };
  let smsTemplateModel: Model<SMSTemplate>;

  beforeEach(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deliveryRecordService = {
      collectMessageStatusByMessageId: jest.fn(),
    };
    messageModel = {
      findById: jest.fn(),
    };
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
        MessageService,
        {
          provide: getModelToken(Message.name),
          useValue: messageModel,
        },
        {
          provide: ProviderService,
          useValue: {},
        },
        {
          provide: SMSTemplateService,
          useValue: {},
        },
        {
          provide: RecipientService,
          useValue: {},
        },
        {
          provide: DeliveryRecordService,
          useValue: deliveryRecordService,
        },
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: {},
        },
        {
          provide: DeviceService,
          useValue: {
            getMostActiveDeviceByUserId: jest.fn(),
          },
        },
        {
          provide: SMSSignatureService,
          useValue: {},
        },
      ],
    }).compile();
    service = module.get<MessageService>(MessageService);
  });
  // 所有测试完成后清理数据库连接
  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  it("should update statusSummary with collect result", async () => {
    const messageId = "test-message-id";
    const mockSummary = {
      recipientCount: 2,
      sentCount: 2,
      deliveredCount: 1,
      readCount: 1,
      failedCount: 0,
    };
    deliveryRecordService.collectMessageStatusByMessageId.mockResolvedValue(
      mockSummary,
    );
    messageModel.findById.mockResolvedValue({
      _id: messageId,
      save: jest.fn().mockResolvedValue(true),
    });
    const result = await service.collectMessageStatus(messageId);
    expect(
      deliveryRecordService.collectMessageStatusByMessageId,
    ).toBeCalledWith(messageId);
    expect(result.statusSummary).toEqual(mockSummary);
  });

  it("should throw NotFoundException if message not found", async () => {
    messageModel.findById.mockResolvedValue(null);
    await expect(service.collectMessageStatus("not-exist-id")).rejects.toThrow(
      "Message with ID not-exist-id not found",
    );
  });
});

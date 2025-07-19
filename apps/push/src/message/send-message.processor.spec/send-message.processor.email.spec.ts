import { faker } from "@faker-js/faker";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";

import { JOB_SEND_MESSAGE } from "src/config/constants";
import {
  DeliveryRecord,
  DeliveryRecordStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { ChannelType } from "src/message/entities/message.entity";
import { EmailSender } from "src/message/integration/email/email-sender";
import * as senderFactory from "src/message/integration/sender-factory";
import { MessageService } from "src/message/message.service";
import { SendMessageProcessor } from "src/message/send-message.processor";
import { ProviderType } from "src/provider/entities/provider.entity";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

// mock sender-factory，方式与 send-message.processor.spec.ts 一致
jest.mock("src/message/integration/sender-factory", () => ({
  getSmsSender: jest.fn(),
  getEmailSender: jest.fn(),
  getAppSender: jest.fn(),
}));

class MockEmailSender extends EmailSender {
  send = jest.fn();
  constructor() {
    super({});
  }
}

describe("SendMessageProcessor - EMAIL Channel", () => {
  let processor: SendMessageProcessor;
  let messageService: jest.Mocked<MessageService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendMessageProcessor,
        {
          provide: MessageService,
          useValue: {
            get: jest.fn(),
            updateStatus: jest.fn(),
            createDeliveryRecords: jest.fn(),
            matchProvider: jest.fn(),
            matchRecipients: jest.fn(),
            collectMessageStatus: jest.fn(),
            selectChannelConfigByLanguage: jest.fn(),
          },
        },
        {
          provide: getModelToken(DeliveryRecord.name),
          useValue: {
            create: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            findById: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            findByIdAndDelete: jest.fn(),
            updateMany: jest.fn(),
            deleteMany: jest.fn(),
            countDocuments: jest.fn(),
            aggregate: jest.fn(),
          },
        },
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: { add: jest.fn() },
        },
        {
          provide: SMSTemplateService,
          useValue: {
            get: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            list: jest.fn(),
            count: jest.fn(),
          },
        },
        {
          provide: SMSSignatureService,
          useValue: {
            get: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            list: jest.fn(),
            count: jest.fn(),
          },
        },
        {
          provide: DeviceService,
          useValue: {
            get: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            list: jest.fn(),
            count: jest.fn(),
            getMostActiveDeviceByUserId: jest.fn(),
          },
        },
      ],
    }).compile();

    processor = module.get<SendMessageProcessor>(SendMessageProcessor);
    messageService = module.get(MessageService);
  });

  it("should be defined", () => {
    expect(processor).toBeDefined();
  });

  describe("pushEmailMessage - EMAIL", () => {
    let deliveryRecord: any;
    let channelConfig: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.EMAIL,
        recipient: {
          email: faker.internet.email(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ email: {} }),
          channelConfig: {
            email: {
              outbox: faker.internet.email(),
            },
          },
        },
        save: jest.fn(),
      };

      channelConfig = {
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };
    });

    it("should successfully send EMAIL message", async () => {
      const mockEmailSender = new MockEmailSender();
      const mockProviderMsgId = faker.string.alphanumeric();
      mockEmailSender.send.mockResolvedValue({
        success: true,
        code: "200",
        message: "success",
        providerMsgId: mockProviderMsgId,
      });
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        mockEmailSender,
      );

      await processor.pushEmailMessage(
        deliveryRecord,
        channelConfig,
        {},
        deliveryRecord.provider.channelConfig.email.outbox,
      );

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.SENT);
      expect(deliveryRecord.providerMsgId).toBe(mockProviderMsgId);
      expect(mockEmailSender.send).toHaveBeenCalledWith(
        deliveryRecord.provider.channelConfig.email.outbox,
        deliveryRecord.recipient.email,
        channelConfig.title,
        expect.any(String), // HTML content
        undefined,
        undefined,
        undefined,
      );
    });

    it("should handle EMAIL sender error", async () => {
      const mockEmailSender = new MockEmailSender();
      mockEmailSender.send.mockRejectedValue(new Error("send error"));
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        mockEmailSender,
      );

      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          channelConfig,
          {},
          deliveryRecord.provider.channelConfig.email.outbox,
        ),
      ).rejects.toThrow("send error");
    });

    it("should handle failed EMAIL send result", async () => {
      const mockEmailSender = new MockEmailSender();
      mockEmailSender.send.mockResolvedValue({
        success: false,
        code: "400",
        message: "failed",
        providerMsgId: null,
      });
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        mockEmailSender,
      );

      await processor.pushEmailMessage(
        deliveryRecord,
        channelConfig,
        {},
        deliveryRecord.provider.channelConfig.email.outbox,
      );

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.errorCode).toBe("400");
      expect(deliveryRecord.errorMessage).toBe("failed");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when EMAIL sender not found", async () => {
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        undefined as any,
      );

      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          channelConfig,
          {},
          deliveryRecord.provider.channelConfig.email.outbox,
        ),
      ).rejects.toThrow("邮件服务未发现");
    });

    it("should throw error when recipient email missing", async () => {
      const mockEmailSender = new MockEmailSender();
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        mockEmailSender,
      );

      deliveryRecord.recipient.email = undefined;

      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          channelConfig,
          {},
          deliveryRecord.provider.channelConfig.email.outbox,
        ),
      ).rejects.toThrow("收件人邮箱不存在");
    });

    it("should throw error when outbox missing", async () => {
      const mockEmailSender = new MockEmailSender();
      (senderFactory.getEmailSender as jest.Mock).mockReturnValue(
        mockEmailSender,
      );

      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          channelConfig,
          {},
          undefined as any,
        ),
      ).rejects.toThrow("缺少邮件发送者");
    });

    it("should throw error when configs missing", async () => {
      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          channelConfig,
          undefined as any,
          deliveryRecord.provider.channelConfig.email.outbox,
        ),
      ).rejects.toThrow("缺少邮件服务配置");
    });

    it("should throw error when channelConfig missing", async () => {
      await expect(
        processor.pushEmailMessage(
          deliveryRecord,
          undefined as any,
          {},
          deliveryRecord.provider.channelConfig.email.outbox,
        ),
      ).rejects.toThrow("缺少邮件渠道配置");
    });
  });

  describe("pushByProvider - EMAIL", () => {
    let deliveryRecord: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.EMAIL,
        recipient: { lang: ["zh"] },
        message: { channelConfig: [] },
        provider: {
          type: "mock",
          extras: JSON.stringify({ email: { outbox: faker.internet.email() } }),
          channelConfig: {
            email: {
              outbox: faker.internet.email(),
            },
          },
        },
      };
    });

    it("should handle EMAIL channel type in pushByProvider", async () => {
      const mockChannelConfig = {
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushEmailMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      const expectedConfigs = JSON.parse(deliveryRecord.provider.extras);

      expect(processor.pushEmailMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        expectedConfigs.email,
        deliveryRecord.provider.channelConfig.email.outbox,
      );
    });

    it("should handle provider extras parsing error", async () => {
      deliveryRecord.provider.extras = "invalid json";

      const mockChannelConfig = {
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      await expect(processor.pushByProvider(deliveryRecord)).rejects.toThrow();
    });

    it("should handle provider extras as null", async () => {
      deliveryRecord.provider.extras = undefined;

      const mockChannelConfig = {
        channelType: ChannelType.EMAIL,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushEmailMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushEmailMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        undefined,
        deliveryRecord.provider.channelConfig.email.outbox,
      );
    });
  });
});

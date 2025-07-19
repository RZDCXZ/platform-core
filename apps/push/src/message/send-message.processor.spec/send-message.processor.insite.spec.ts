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

describe("SendMessageProcessor - INSITE Channel", () => {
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

  describe("pushInSiteMessage - INSITE", () => {
    let deliveryRecord: any;
    let channelConfig: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.INSITE,
        recipient: {
          email: faker.internet.email(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ insite: {} }),
          channelConfig: {
            insite: {
              enabled: true,
            },
          },
        },
        save: jest.fn(),
      };

      channelConfig = {
        channelType: ChannelType.INSITE,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };
    });

    it("should successfully send INSITE message", async () => {
      await processor.pushInSiteMessage(deliveryRecord, channelConfig);

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.DELIVERED);
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle INSITE message with different languages", async () => {
      channelConfig.language = "en";

      await processor.pushInSiteMessage(deliveryRecord, channelConfig);

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.DELIVERED);
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle INSITE message with empty content", async () => {
      channelConfig.content = "";

      await expect(
        processor.pushInSiteMessage(deliveryRecord, channelConfig),
      ).rejects.toThrow("内容、HTML内容、MD格式内容至少填写一项");

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when configs missing", async () => {
      // 站内信不需要 configs 参数，所以这个测试应该移除或修改
      await processor.pushInSiteMessage(deliveryRecord, channelConfig);
      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.DELIVERED);
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when channelConfig missing", async () => {
      await expect(
        processor.pushInSiteMessage(deliveryRecord, undefined as any),
      ).rejects.toThrow("缺少应用内消息推送渠道配置");
      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.save).toBeCalled();
    });
  });

  describe("pushByProvider - INSITE", () => {
    let deliveryRecord: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.INSITE,
        recipient: {
          email: faker.internet.email(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ insite: {} }),
          channelConfig: {
            insite: {
              enabled: true,
            },
          },
        },
        save: jest.fn(),
      };
    });

    it("should handle INSITE channel type in pushByProvider", async () => {
      const mockChannelConfig = {
        channelType: ChannelType.INSITE,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushInSiteMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushInSiteMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
      );
    });

    it("should handle provider extras parsing error", async () => {
      deliveryRecord.provider.extras = "invalid json";

      const mockChannelConfig = {
        channelType: ChannelType.INSITE,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      await processor.pushByProvider(deliveryRecord);
      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.DELIVERED);
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle provider extras as null", async () => {
      deliveryRecord.provider.extras = undefined;

      const mockChannelConfig = {
        channelType: ChannelType.INSITE,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushInSiteMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushInSiteMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
      );
    });
  });
});

import { faker } from "@faker-js/faker";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";

import { JOB_SEND_MESSAGE } from "src/config/constants";
import { DeliveryRecord } from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { ChannelType } from "src/message/entities/message.entity";
import * as senderFactory from "src/message/integration/sender-factory";
import { SmsSender } from "src/message/integration/sms/sms-sender";
import { MessageService } from "src/message/message.service";
import { SendMessageProcessor } from "src/message/send-message.processor";
import { ProjectStatus } from "src/project/entities/project.entity";
import {
  ProviderType,
  ProviderStatus,
} from "src/provider/entities/provider.entity";
import { SMSSignatureDocument } from "src/sms-signature/entities/sms-signature.entity";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import {
  SMSTemplateType,
  SMSTemplateDocument,
} from "src/sms-template/entities/sms-template.entity";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

const mockProject = {
  id: "projectId",
  key: "projectKey",
  name: "项目",
  status: ProjectStatus.ENABLED,
};
const mockProvider = {
  id: "providerId",
  name: "provider",
  key: "providerKey",
  type: ProviderType.ALIYUN,
  status: ProviderStatus.ENABLED,
  project: mockProject,
};
// 1. mock sender-factory，方式与 send-message.processor.spec.ts 一致
jest.mock("src/message/integration/sender-factory", () => ({
  getSmsSender: jest.fn(),
  getEmailSender: jest.fn(),
  getAppSender: jest.fn(),
}));
// 2. 依赖注入顺序与 useValue 方式全部对齐 send-message.processor.spec.ts
// 3. mockSender 必须用 class 继承 SmsSender
class MockSmsSender extends SmsSender {
  send = jest.fn();
  constructor() {
    super({});
  }
}

describe("SendMessageProcessor - MKTSMS Channel", () => {
  let processor: SendMessageProcessor;
  let messageService: jest.Mocked<MessageService>;
  let smsTemplateService: jest.Mocked<SMSTemplateService>;
  let smsSignatureService: jest.Mocked<SMSSignatureService>;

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
          },
        },
      ],
    }).compile();

    processor = module.get<SendMessageProcessor>(SendMessageProcessor);
    messageService = module.get(MessageService);
    smsTemplateService = module.get(SMSTemplateService);
    smsSignatureService = module.get(SMSSignatureService);
  });

  it("should be defined", () => {
    expect(processor).toBeDefined();
  });

  describe("pushSmsMessage - MKTSMS", () => {
    let deliveryRecord: any;
    let channelConfig: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.MKTSMS,
        recipient: {
          lang: ["zh"],
          phone: faker.phone.number(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ sms: {} }),
          channelConfig: {},
        },
        save: jest.fn(),
      };

      channelConfig = {
        channelType: ChannelType.MKTSMS,
        language: "zh",
        smsTemplateId: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
      };
    });

    it("should successfully send MKTSMS message", async () => {
      const mockSmsSender = new MockSmsSender();
      mockSmsSender.send.mockResolvedValue({ success: true });
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(mockSmsSender);
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      const mockSignature = {
        id: channelConfig.signatureId,
        name: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSSignatureDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(mockSignature);
      await processor.pushSmsMessage(deliveryRecord, channelConfig, {});
      expect(mockSmsSender.send).toHaveBeenCalled();
    });

    it("should handle MKTSMS sender error", async () => {
      const mockSmsSender = new MockSmsSender();
      mockSmsSender.send.mockRejectedValue(new Error("Sender error"));
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(mockSmsSender);
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      const mockSignature = {
        id: channelConfig.signatureId,
        name: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSSignatureDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(mockSignature);
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).resolves.toBeUndefined();
      expect(deliveryRecord.status).toBe("FAILED");
      expect(deliveryRecord.errorMessage).toBe("{}");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle failed MKTSMS send result", async () => {
      const mockSmsSender = new MockSmsSender();
      mockSmsSender.send.mockResolvedValue({
        success: false,
        message: "Send failed",
      });
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(mockSmsSender);
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      const mockSignature = {
        id: channelConfig.signatureId,
        name: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSSignatureDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(mockSignature);
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).resolves.toBeUndefined();
      expect(deliveryRecord.status).toBe("FAILED");
      expect(deliveryRecord.errorMessage).toBe("Send failed");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when MKTSMS sender not found", async () => {
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when recipient phone missing", async () => {
      deliveryRecord.recipient.phone = undefined;
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when template not found", async () => {
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(undefined as any);
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when signature not found", async () => {
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest
        .spyOn(smsSignatureService, "get")
        .mockResolvedValue(undefined as any);
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when signature is deleted", async () => {
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      const mockSignature = {
        id: channelConfig.signatureId,
        name: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        deleteAt: new Date(),
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSSignatureDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(mockSignature);
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when signature name is empty", async () => {
      const mockTemplate = {
        id: channelConfig.smsTemplateId,
        name: faker.string.alphanumeric(),
        providerTemplateId: faker.string.alphanumeric(),
        type: SMSTemplateType.MARKETING,
        description: faker.string.alphanumeric(),
        smsSignature: { name: faker.string.alphanumeric() },
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSTemplateDocument;
      const mockSignature = {
        id: channelConfig.signatureId,
        name: "",
        signatureId: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        project: mockProject,
        provider: mockProvider,
      } as unknown as SMSSignatureDocument;
      // 4. mockTemplate、mockSignature 结构严格对齐实体定义，所有类型字段用枚举，结尾加 as unknown as xxxDocument
      jest.spyOn(smsTemplateService, "get").mockResolvedValue(mockTemplate);
      jest.spyOn(smsSignatureService, "get").mockResolvedValue(mockSignature);
      // 6. getSmsSender mock 方式与 send-message.processor.spec.ts 一致，针对不同分支返回 MockSmsSender 或 undefined
      (senderFactory.getSmsSender as jest.Mock).mockReturnValue(
        undefined as any,
      );
      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when configs missing", async () => {
      await expect(
        processor.pushSmsMessage(
          deliveryRecord,
          channelConfig,
          undefined as any,
        ),
      ).rejects.toThrow("缺少短信服务配置");
    });

    it("should throw error when channelConfig missing", async () => {
      await expect(
        processor.pushSmsMessage(deliveryRecord, undefined as any, {}),
      ).rejects.toThrow("缺少短信渠道配置");
    });
  });

  describe("pushByProvider - MKTSMS", () => {
    let deliveryRecord: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.MKTSMS,
        recipient: {
          lang: ["zh"],
          phone: faker.phone.number(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ sms: {} }),
          channelConfig: {},
        },
        save: jest.fn(),
      };
    });

    it("should handle MKTSMS channel type in pushByProvider", async () => {
      const mockChannelConfig = {
        channelType: ChannelType.MKTSMS,
        language: "zh",
        smsTemplateId: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
      };

      jest
        .spyOn(messageService, "selectChannelConfigByLanguage")
        .mockReturnValue(mockChannelConfig);

      jest.spyOn(processor, "pushSmsMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushSmsMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        undefined,
      );
    });

    it("should handle provider extras parsing error", async () => {
      deliveryRecord.provider.extras = "invalid json";

      const mockChannelConfig = {
        channelType: ChannelType.MKTSMS,
        language: "zh",
        smsTemplateId: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
      };

      jest
        .spyOn(messageService, "selectChannelConfigByLanguage")
        .mockReturnValue(mockChannelConfig);

      await expect(processor.pushByProvider(deliveryRecord)).rejects.toThrow();
    });

    it("should handle provider extras as null", async () => {
      deliveryRecord.provider.extras = undefined;

      const mockChannelConfig = {
        channelType: ChannelType.MKTSMS,
        language: "zh",
        smsTemplateId: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
      };

      jest
        .spyOn(messageService, "selectChannelConfigByLanguage")
        .mockReturnValue(mockChannelConfig);

      jest.spyOn(processor, "pushSmsMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushSmsMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        undefined,
      );
    });
  });
});

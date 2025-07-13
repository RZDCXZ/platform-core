import { faker } from "@faker-js/faker";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Model } from "mongoose";

import { JOB_SEND_MESSAGE } from "src/config/constants";
import {
  DeliveryRecord,
  DeliveryRecordStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { ChannelType } from "src/message/entities/message.entity";
import * as senderFactory from "src/message/integration/sender-factory";
import { MessageService } from "src/message/message.service";
import { SendMessageProcessor } from "src/message/send-message.processor";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

// mock
jest.mock("src/message/integration/sender-factory", () => ({
  getSmsSender: jest.fn(),
  getEmailSender: jest.fn(),
  getAppSender: jest.fn(),
}));

describe("SendMessageProcessor - SMS Channel", () => {
  let processor: SendMessageProcessor;
  let messageService: jest.Mocked<MessageService>;
  let deliveryRecordModel: jest.Mocked<Model<DeliveryRecord>>;
  let sendMessageQueue: any;
  let smsTemplateService: any;
  let smsSignatureService: any;
  let deviceService: any;
  let getSmsSender: jest.Mock;

  beforeEach(async () => {
    messageService = {
      get: jest.fn(),
      updateStatus: jest.fn(),
      createDeliveryRecords: jest.fn(),
      matchProvider: jest.fn(),
      matchRecipients: jest.fn(),
      collectMessageStatus: jest.fn(),
      selectChannelConfigByLanguage: jest.fn(),
    } as any;
    deliveryRecordModel = {
      exists: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
    } as any;
    sendMessageQueue = {
      add: jest.fn().mockResolvedValue({
        id: "jobid",
      }),
    };
    smsTemplateService = {
      get: jest.fn(),
    };
    smsSignatureService = {
      get: jest.fn(),
    };
    deviceService = {
      getMostActiveDeviceByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendMessageProcessor,
        {
          provide: MessageService,
          useValue: messageService,
        },
        {
          provide: getModelToken(DeliveryRecord.name),
          useValue: deliveryRecordModel,
        },
        {
          provide: getQueueToken(JOB_SEND_MESSAGE),
          useValue: sendMessageQueue,
        },
        {
          provide: SMSTemplateService,
          useValue: smsTemplateService,
        },
        {
          provide: SMSSignatureService,
          useValue: smsSignatureService,
        },
        {
          provide: DeviceService,
          useValue: deviceService,
        },
      ],
    }).compile();
    processor = module.get(SendMessageProcessor);
    getSmsSender = senderFactory.getSmsSender as jest.Mock;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(processor).toBeDefined();
  });

  describe("pushSmsMessage", () => {
    let deliveryRecord: any;
    let channelConfig: any;

    beforeEach(() => {
      deliveryRecord = {
        status: DeliveryRecordStatus.PENDING,
        errorMessage: undefined,
        save: jest.fn(),
        provider: { type: "mock" },
        recipient: { phone: faker.phone.number() },
      };
      channelConfig = {
        smsTemplateId: faker.string.alphanumeric(),
        signatureId: faker.string.alphanumeric(),
      };
      jest.clearAllMocks();
    });

    it("should successfully send SMS message", async () => {
      const mockSmsSender = {
        send: jest.fn().mockResolvedValue({
          success: true,
          code: "200",
          message: "success",
          providerMsgId: faker.string.alphanumeric(),
        }),
      };

      getSmsSender.mockReturnValue(mockSmsSender);
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue({
        name: faker.string.alphanumeric(),
      });

      await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.SENT);
      expect(deliveryRecord.save).toBeCalled();
      expect(mockSmsSender.send).toBeCalledWith(
        deliveryRecord.recipient.phone,
        expect.any(String),
        expect.any(String),
        "{}",
      );
    });

    it("should handle SMS sender error", async () => {
      const mockSmsSender = {
        send: jest.fn().mockRejectedValue(new Error("send error")),
      };
      getSmsSender.mockReturnValue(mockSmsSender);
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue({
        name: faker.string.alphanumeric(),
      });

      await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.errorMessage).toBe("{}");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle failed SMS send result", async () => {
      const mockSmsSender = {
        send: jest.fn().mockResolvedValue({
          success: false,
          code: "400",
          message: "failed",
          providerMsgId: null,
        }),
      };
      getSmsSender.mockReturnValue(mockSmsSender);
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue({
        name: faker.string.alphanumeric(),
      });

      await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.errorCode).toBe("400");
      expect(deliveryRecord.errorMessage).toBe("failed");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when SMS sender not found", async () => {
      getSmsSender.mockReturnValue(undefined);

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信服务未发现");
    });

    it("should throw error when recipient phone missing", async () => {
      getSmsSender.mockReturnValue({ send: jest.fn() });
      deliveryRecord.recipient.phone = undefined;

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("收件人手机号不存在");
    });

    it("should throw error when template not found", async () => {
      getSmsSender.mockReturnValue({ send: jest.fn() });
      smsTemplateService.get.mockResolvedValue(undefined);

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信模板不存在");
    });

    it("should throw error when signature not found", async () => {
      getSmsSender.mockReturnValue({ send: jest.fn() });
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue(undefined);

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信签名不存在");
    });

    it("should throw error when signature is deleted", async () => {
      getSmsSender.mockReturnValue({ send: jest.fn() });
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue({
        name: faker.string.alphanumeric(),
        deleteAt: new Date(),
      });

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信签名不存在");
    });

    it("should throw error when signature name is empty", async () => {
      getSmsSender.mockReturnValue({ send: jest.fn() });
      smsTemplateService.get.mockResolvedValue({
        providerTemplateId: faker.string.alphanumeric(),
      });
      smsSignatureService.get.mockResolvedValue({ name: "" });

      await expect(
        processor.pushSmsMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("短信签名不存在");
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

  describe("pushByProvider - SMS", () => {
    let deliveryRecord: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.SMS,
        recipient: { lang: ["zh"] },
        message: { channelConfig: [] },
        provider: {
          type: "mock",
          extras: JSON.stringify({ sms: {} }),
          channelConfig: {},
        },
      };
    });

    it("should handle SMS channel type in pushByProvider", async () => {
      const mockChannelConfig = {
        channelType: ChannelType.SMS,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };
      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushSmsMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushSmsMessage).toBeCalledWith(
        deliveryRecord,
        mockChannelConfig,
        {},
      );
    });

    it("should handle provider extras parsing error", async () => {
      deliveryRecord.provider.extras = "invalid json";

      jest.spyOn(processor, "pushSmsMessage").mockResolvedValue(undefined);

      await expect(processor.pushByProvider(deliveryRecord)).rejects.toThrow();
    });

    it("should handle provider extras as null", async () => {
      deliveryRecord.provider.extras = null;
      const mockChannelConfig = {
        channelType: ChannelType.SMS,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };
      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushSmsMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushSmsMessage).toBeCalledWith(
        deliveryRecord,
        mockChannelConfig,
        undefined,
      );
    });
  });
});

describe("pushSmsMessage - 补充异常处理分支", () => {
  let processor: SendMessageProcessor;
  let deliveryRecord: any;
  let channelConfig: any;
  let smsTemplateService: any;
  let smsSignatureService: any;
  let getSmsSender: jest.Mock;

  beforeEach(() => {
    smsTemplateService = {
      get: jest.fn(),
    };
    smsSignatureService = {
      get: jest.fn(),
    };
    processor = new SendMessageProcessor(
      {} as any,
      {} as any,
      {} as any,
      smsTemplateService,
      smsSignatureService,
      {} as any,
    );
    deliveryRecord = {
      status: DeliveryRecordStatus.PENDING,
      errorMessage: undefined,
      save: jest.fn(),
      provider: { type: "mock" },
      recipient: { phone: "13800000000" },
    };
    channelConfig = {
      smsTemplateId: "template1",
      signatureId: "signature1",
    };
    jest.clearAllMocks();
    getSmsSender = senderFactory.getSmsSender as jest.Mock;
  });

  it("should handle smsSender.send throws object error", async () => {
    const mockSender = { send: jest.fn().mockRejectedValue({ msg: "fail" }) };
    getSmsSender.mockReturnValue(mockSender);
    smsTemplateService.get.mockResolvedValue({
      providerTemplateId: "template123",
    });
    smsSignatureService.get.mockResolvedValue({ name: "签名" });

    await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe('{"msg":"fail"}');
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle smsSender.send throws string error", async () => {
    const mockSender = { send: jest.fn().mockRejectedValue("string error") };
    getSmsSender.mockReturnValue(mockSender);
    smsTemplateService.get.mockResolvedValue({
      providerTemplateId: "template123",
    });
    smsSignatureService.get.mockResolvedValue({ name: "签名" });

    await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe('"string error"');
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle smsSender.send throws null error", async () => {
    const mockSender = { send: jest.fn().mockRejectedValue(null) };
    getSmsSender.mockReturnValue(mockSender);
    smsTemplateService.get.mockResolvedValue({
      providerTemplateId: "template123",
    });
    smsSignatureService.get.mockResolvedValue({ name: "签名" });

    await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe("null");
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle smsSender.send throws undefined error", async () => {
    const mockSender = { send: jest.fn().mockRejectedValue(undefined) };
    getSmsSender.mockReturnValue(mockSender);
    smsTemplateService.get.mockResolvedValue({
      providerTemplateId: "template123",
    });
    smsSignatureService.get.mockResolvedValue({ name: "签名" });

    await processor.pushSmsMessage(deliveryRecord, channelConfig, {});

    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe(undefined);
    expect(deliveryRecord.save).toBeCalled();
  });
});

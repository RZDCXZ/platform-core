import { faker } from "@faker-js/faker";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";

import { JOB_SEND_MESSAGE } from "src/config/constants";
import {
  DeliveryRecord,
  DeliveryRecordStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { ChannelType } from "src/message/entities/message.entity";
import { AppSender } from "src/message/integration/app/app-sender";
import * as senderFactory from "src/message/integration/sender-factory";
import { MessageService } from "src/message/message.service";
import { SendMessageProcessor } from "src/message/send-message.processor";
import { ProjectStatus } from "src/project/entities/project.entity";
import {
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

// mock sender-factory，方式与 send-message.processor.spec.ts 一致
jest.mock("src/message/integration/sender-factory", () => ({
  getSmsSender: jest.fn(),
  getEmailSender: jest.fn(),
  getAppSender: jest.fn(),
}));

const mockProject = {
  id: new ObjectId().toString(),
  key: faker.string.alphanumeric(),
  name: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
};

const mockProvider = {
  id: new ObjectId().toString(),
  name: faker.string.alphanumeric(),
  key: faker.string.alphanumeric(),
  type: ProviderType.JIGUANG,
  status: ProviderStatus.ENABLED,
  project: mockProject,
};

class MockAppSender extends AppSender {
  send = jest.fn();
  constructor() {
    super({});
  }
}

describe("SendMessageProcessor - APPPUSH Channel", () => {
  let processor: SendMessageProcessor;
  let messageService: jest.Mocked<MessageService>;
  let deviceService: jest.Mocked<DeviceService>;

  // let messageService: MessageService;
  // let deviceService: DeviceService;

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
    deviceService = module.get(DeviceService);
  });

  it("should be defined", () => {
    expect(processor).toBeDefined();
  });

  describe("pushAppMessage - APPPUSH", () => {
    let deliveryRecord: any;
    let channelConfig: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.APPPUSH,
        recipient: {
          userId: new ObjectId().toString(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ appPush: {} }),
          channelConfig: {},
        },
        project: {
          id: mockProject.id,
        },
        save: jest.fn(),
      };

      channelConfig = {
        channelType: ChannelType.APPPUSH,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };
    });

    it("should successfully send APPPUSH message", async () => {
      const mockAppSender = new MockAppSender();
      mockAppSender.send.mockResolvedValue({
        success: true,
        code: "200",
        message: "success",
        providerMsgId: mockProvider.id,
      });
      (senderFactory.getAppSender as jest.Mock).mockReturnValue(mockAppSender);

      const mockDevice = {
        id: new ObjectId().toString(),
        deviceToken: faker.string.alphanumeric(),
        platform: "iOS",
        project: mockProject,
        userId: new ObjectId().toString(),
        provider: mockProvider,
      } as any;

      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(mockDevice);

      await processor.pushAppMessage(deliveryRecord, channelConfig, {});

      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.SENT);
      expect(deliveryRecord.providerMsgId).toBe(mockProvider.id);
      expect(mockAppSender.send).toHaveBeenCalledWith(
        mockDevice.deviceToken,
        channelConfig.title,
        channelConfig.content,
        undefined,
        undefined,
        undefined,
      );
    });

    it("should handle APPPUSH sender error", async () => {
      const mockAppSender = new MockAppSender();
      mockAppSender.send.mockRejectedValue(new Error("send error"));
      (senderFactory.getAppSender as jest.Mock).mockReturnValue(mockAppSender);

      const mockDevice = {
        id: new ObjectId().toString(),
        deviceToken: faker.string.alphanumeric(),
        platform: "iOS",
        project: mockProject,
        userId: new ObjectId().toString(),
        provider: mockProvider,
      } as any;

      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(mockDevice);

      await expect(
        processor.pushAppMessage(deliveryRecord, channelConfig, {}),
      ).resolves.toBeUndefined();
      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.errorMessage).toBe("{}");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should handle failed APPPUSH send result", async () => {
      const mockAppSender = new MockAppSender();
      mockAppSender.send.mockResolvedValue({
        success: false,
        code: "400",
        message: "failed",
        providerMsgId: null,
      });
      (senderFactory.getAppSender as jest.Mock).mockReturnValue(mockAppSender);

      const mockDevice = {
        id: new ObjectId().toString(),
        deviceToken: faker.string.alphanumeric(),
        platform: "iOS",
        project: mockProject,
        userId: new ObjectId().toString(),
        provider: mockProvider,
      } as any;

      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(mockDevice);

      await expect(
        processor.pushAppMessage(deliveryRecord, channelConfig, {}),
      ).resolves.toBeUndefined();
      expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
      expect(deliveryRecord.errorCode).toBe("400");
      expect(deliveryRecord.errorMessage).toBe("failed");
      expect(deliveryRecord.save).toBeCalled();
    });

    it("should throw error when APPPUSH sender not found", async () => {
      (senderFactory.getAppSender as jest.Mock).mockReturnValue(
        undefined as any,
      );

      await expect(
        processor.pushAppMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("App推送服务未发现");
    });

    it("should throw error when device not found", async () => {
      const mockAppSender = new MockAppSender();
      (senderFactory.getAppSender as jest.Mock).mockReturnValue(mockAppSender);

      deviceService.getMostActiveDeviceByUserId.mockResolvedValue(
        undefined as any,
      );

      await expect(
        processor.pushAppMessage(deliveryRecord, channelConfig, {}),
      ).rejects.toThrow("收件人没有注册的设备，无法发送App推送");
    });

    it("should throw error when configs missing", async () => {
      await expect(
        processor.pushAppMessage(
          deliveryRecord,
          channelConfig,
          undefined as any,
        ),
      ).rejects.toThrow("缺少App推送服务配置");
    });

    it("should throw error when channelConfig missing", async () => {
      await expect(
        processor.pushAppMessage(deliveryRecord, undefined as any, {}),
      ).rejects.toThrow("缺少App推送渠道配置");
    });
  });

  describe("pushByProvider - APPPUSH", () => {
    let deliveryRecord: any;

    beforeEach(() => {
      deliveryRecord = {
        channelType: ChannelType.APPPUSH,
        recipient: {
          userId: new ObjectId().toString(),
        },
        message: { channelConfig: [] },
        provider: {
          type: ProviderType.ALIYUN,
          extras: JSON.stringify({ appPush: {} }),
          channelConfig: {},
        },
        save: jest.fn(),
      };
    });

    it("should handle APPPUSH channel type in pushByProvider", async () => {
      const mockChannelConfig = {
        channelType: ChannelType.APPPUSH,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushAppMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushAppMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        {},
      );
    });

    it("should handle provider extras parsing error", async () => {
      deliveryRecord.provider.extras = "invalid json";

      const mockChannelConfig = {
        channelType: ChannelType.APPPUSH,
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
        channelType: ChannelType.APPPUSH,
        language: "zh",
        title: faker.string.alphanumeric(),
        content: faker.string.alphanumeric(),
      };

      messageService.selectChannelConfigByLanguage.mockReturnValue(
        mockChannelConfig,
      );

      jest.spyOn(processor, "pushAppMessage").mockResolvedValue(undefined);

      await processor.pushByProvider(deliveryRecord);

      expect(processor.pushAppMessage).toHaveBeenCalledWith(
        deliveryRecord,
        mockChannelConfig,
        undefined,
      );
    });
  });
});

describe("pushAppMessage - 补充异常处理分支", () => {
  let processor: SendMessageProcessor;
  let deliveryRecord: any;
  let channelConfig: any;
  let deviceService: any;
  let getAppSender: jest.Mock;

  beforeEach(() => {
    deviceService = {
      getMostActiveDeviceByUserId: jest.fn(),
    };
    processor = new SendMessageProcessor(
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      deviceService,
    );
    deliveryRecord = {
      status: DeliveryRecordStatus.PENDING,
      errorMessage: undefined,
      save: jest.fn(),
      provider: {
        type: "mock",
        id: "pid",
      },
      recipient: { userId: "uid" },
      project: { id: "prjid" },
    };
    channelConfig = {
      title: "t",
      content: "c",
    };
    jest.clearAllMocks();
    getAppSender = senderFactory.getAppSender as jest.Mock;
  });

  it("should handle getAppSender throws error", async () => {
    getAppSender.mockImplementation(() => {
      throw new Error("App sender config error");
    });

    await expect(
      processor.pushAppMessage(deliveryRecord, channelConfig, {}),
    ).rejects.toThrow("App sender config error");
    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe("App sender config error");
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle getAppSender throws error with no message", async () => {
    getAppSender.mockImplementation(() => {
      throw new Error();
    });

    await expect(
      processor.pushAppMessage(deliveryRecord, channelConfig, {}),
    ).rejects.toThrow("App推送服务配置错误");
    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe("App推送服务配置错误");
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle app sender send throws object error", async () => {
    const mockSender = {
      send: jest.fn().mockRejectedValue({ msg: "error object" }),
    };
    getAppSender.mockReturnValue(mockSender);
    deviceService.getMostActiveDeviceByUserId.mockResolvedValue({
      deviceToken: "token123",
    });

    await processor.pushAppMessage(deliveryRecord, channelConfig, {});
    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe('{"msg":"error object"}');
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle app sender send throws string error", async () => {
    const mockSender = {
      send: jest.fn().mockRejectedValue("string error"),
    };
    getAppSender.mockReturnValue(mockSender);
    deviceService.getMostActiveDeviceByUserId.mockResolvedValue({
      deviceToken: "token123",
    });

    await processor.pushAppMessage(deliveryRecord, channelConfig, {});
    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe('"string error"');
    expect(deliveryRecord.save).toBeCalled();
  });

  it("should handle app sender send throws null error", async () => {
    const mockSender = {
      send: jest.fn().mockRejectedValue(null),
    };
    getAppSender.mockReturnValue(mockSender);
    deviceService.getMostActiveDeviceByUserId.mockResolvedValue({
      deviceToken: "token123",
    });

    await processor.pushAppMessage(deliveryRecord, channelConfig, {});
    expect(deliveryRecord.status).toBe(DeliveryRecordStatus.FAILED);
    expect(deliveryRecord.errorMessage).toBe("null");
    expect(deliveryRecord.save).toBeCalled();
  });
});

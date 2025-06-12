import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";

import { Message } from "./entities/message.entity";
import { MessageService } from "./message.service";
import { DeliveryRecordService } from "../delivery-record/delivery-record.service";
import { ProviderService } from "../provider/provider.service";
import { RecipientService } from "../recipient/recipient.service";

const JOB_SEND_MESSAGE = "push-job-send-message";

describe("MessageService", () => {
  let service: MessageService;
  let messageModel: any;
  let deliveryRecordService: { collectMessageStatusByMessageId: jest.Mock };

  beforeEach(async () => {
    deliveryRecordService = {
      collectMessageStatusByMessageId: jest.fn(),
    };
    messageModel = {
      findById: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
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
      ],
    }).compile();
    service = module.get<MessageService>(MessageService);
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

import { Test, TestingModule } from "@nestjs/testing";

import {
  MessageType,
  PublishMessage,
  PublishMessageStatus,
} from "src/publish-message";

import {
  InboxMessage,
  InboxMessageStatus,
} from "./entities/inbox-message.entity";
import { InboxMessageController } from "./inbox-message.controller";
import { InboxMessageService } from "./inbox-message.service";

const testId = "test-id-1";
const mockPublishMessage = (id: string): PublishMessage => ({
  id,
  title: "test-tile-1",
  subtitle: "test-subtitle-1",
  type: MessageType.VD_REPORT_CREATED,
  status: PublishMessageStatus.CREATED,
});
const mockInboxMessage = (id: string): InboxMessage => ({
  id,
  title: "test-tile-1",
  subtitle: "test-subtitle-1",
  type: MessageType.VD_REPORT_CREATED,
  status: InboxMessageStatus.UNREAD,
  uid: "test-user-id-1",
  publishMessage: mockPublishMessage("test-publish-message-id-1"),
});

describe("InboxMessagesController", () => {
  let controller: InboxMessageController;
  let response: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InboxMessageController],
      providers: [
        {
          provide: InboxMessageService,
          useValue: {
            list: jest.fn().mockResolvedValue([mockInboxMessage(testId)]),
            count: jest.fn().mockResolvedValue(1),
            create: jest.fn().mockResolvedValue(mockInboxMessage(testId)),
            get: jest.fn().mockResolvedValue(mockInboxMessage(testId)),
            read: jest.fn().mockResolvedValue(mockInboxMessage(testId)),
          },
        },
      ],
    }).compile();

    controller = module.get<InboxMessageController>(InboxMessageController);
    response = {
      set: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("listInboxMessages", () => {
    it("should list publish messages", async () => {
      const inboxMessages = await controller.list({} as any, response);
      expect(inboxMessages).toBeDefined();
      expect(inboxMessages).toHaveLength(1);
    });
  });

  describe("getInboxMessage", () => {
    it("should get publish message", async () => {
      const inboxMessage = await controller.get(testId);
      expect(inboxMessage).toBeDefined();
      expect(inboxMessage).toMatchObject(mockInboxMessage(testId));
    });
  });

  describe("readInboxMessage", () => {
    it("should read publish message", async () => {
      const inboxMessage = await controller.read(testId);
      expect(inboxMessage).toBeDefined();
      expect(inboxMessage).toMatchObject(mockInboxMessage(testId));
    });
  });
});

import { createUser, getUser, listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import {
  AchievementProgress,
  AchievementProgressSchema,
  AchievementProgressService,
} from "src/achievement-progress";
import { settings } from "src/config";
import {
  InboxMessage,
  InboxMessageSchema,
  InboxMessageService,
} from "src/inbox-message";
import {
  MessageResourceType,
  MessageType,
  PublishMessage,
  PublishMessageProcessor,
  PublishMessageSchema,
  PublishMessageService,
  PublishMessageStatus,
} from "src/publish-message";
import { ReportService } from "src/report";
import { UserService } from "src/user";

const mockUser = {
  email: "aaa@aa.com",
  name: "kitty",
  password: "123456",
  username: "kitty",
};

const mockPublishMessage = (): PublishMessage => ({
  title: "test-tile-1",
  type: MessageType.VD_REPORT_CREATED,
  subtitle: "test-subtitle-1",
  status: PublishMessageStatus.CREATED,
  resources: [
    {
      id: "662252f0fb9647cdc23baaf3",
      type: MessageResourceType.REPORT,
    },
  ],
  id: "662252f0fb9647cdc23baaf3",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-publish-message-processor-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  createUser: jest.fn(),
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

describe("PublishMessageProcessor", () => {
  let publishMessageProcessor: PublishMessageProcessor;
  let inboxMessageService: InboxMessageService;
  let mongoConnection: Connection;
  let inboxMessageModel: Model<InboxMessage>;
  let achievementProgressModel: Model<AchievementProgress>;
  let publishMessageModel: Model<PublishMessage>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    achievementProgressModel = mongoConnection.model<AchievementProgress>(
      AchievementProgress.name,
      AchievementProgressSchema,
    );
    inboxMessageModel = mongoConnection.model<InboxMessage>(
      InboxMessage.name,
      InboxMessageSchema,
    );
    publishMessageModel = mongoConnection.model<PublishMessage>(
      PublishMessage.name,
      PublishMessageSchema,
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishMessageProcessor,
        PublishMessageService,
        {
          provide: getModelToken(PublishMessage.name),
          useValue: publishMessageModel,
        },
        InboxMessageService,
        {
          provide: getModelToken(InboxMessage.name),
          useValue: inboxMessageModel,
        },
        {
          provide: ReportService,
          useValue: {
            getMany: jest
              .fn()
              .mockResolvedValue([{ uid: "test-report-uid-1" }]),
          },
        },
        AchievementProgressService,
        {
          provide: getModelToken(AchievementProgress.name),
          useValue: achievementProgressModel,
        },
        UserService,
      ],
    }).compile();

    inboxMessageService = module.get<InboxMessageService>(InboxMessageService);
    publishMessageProcessor = module.get<PublishMessageProcessor>(
      PublishMessageProcessor,
    );
    (createUser as jest.Mock).mockResolvedValue({
      data: {
        id: "xxxx",
        ns: settings.init.namespace.key,
        ...mockUser,
      },
    });
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: "xxxx",
        ns: settings.init.namespace.key,
        ...mockUser,
      },
    });
    const headers = new Headers();
    headers.set("x-total-count", "3");
    (listUsers as jest.Mock).mockResolvedValue({
      data: [
        {
          id: "xxxx",
          ns: settings.init.namespace.key,
          ...mockUser,
        },
      ],
      response: {
        headers,
      } as unknown as Response,
    });
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should be defined", () => {
    expect(publishMessageProcessor).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("processByPublishMessage", () => {
    it("should create inbox message", async () => {
      const inboxMessagesBefore = await inboxMessageService.list({});
      expect(inboxMessagesBefore).toBeDefined();
      expect(inboxMessagesBefore).toHaveLength(0);
      await publishMessageProcessor.handleCreateInboxMessage(
        mockPublishMessage(),
      );
      const inboxMessages = await inboxMessageService.list({});
      expect(inboxMessages).toBeDefined();
      expect(inboxMessages).toHaveLength(1);
    });
  });
});

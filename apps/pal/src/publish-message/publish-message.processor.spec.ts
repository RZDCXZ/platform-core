import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import {
  AchievementProgress,
  AchievementProgressSchema,
  AchievementProgressService,
} from 'src/achievement-progress';
import { settings } from 'src/config';
import {
  InboxMessage,
  InboxMessageSchema,
  InboxMessageService,
} from 'src/inbox-message';
import {
  MessageResourceType,
  MessageType,
  PublishMessage,
  PublishMessageProcessor,
  PublishMessageSchema,
  PublishMessageService,
  PublishMessageStatus,
} from 'src/publish-message';
import { ReportService } from 'src/report';
import { UserService } from 'src/user';

const mockUser = {
  email: 'aaa@aa.com',
  name: 'kitty',
  password: '123456',
  username: 'kitty',
};

const mockPublishMessage = (): PublishMessage => ({
  title: 'test-tile-1',
  type: MessageType.VD_REPORT_CREATED,
  subtitle: 'test-subtitle-1',
  status: PublishMessageStatus.CREATED,
  resources: [
    { id: '662252f0fb9647cdc23baaf3', type: MessageResourceType.REPORT },
  ],
  id: '662252f0fb9647cdc23baaf3',
});

describe('PublishMessageProcessor', () => {
  let publishMessageProcessor: PublishMessageProcessor;
  let inboxMessageService: InboxMessageService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let inboxMessageModel: Model<InboxMessage>;
  let achievementProgressModel: Model<AchievementProgress>;
  let publishMessageModel: Model<PublishMessage>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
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
              .mockResolvedValue([{ uid: 'test-report-uid-1' }]),
          },
        },
        AchievementProgressService,
        {
          provide: getModelToken(AchievementProgress.name),
          useValue: achievementProgressModel,
        },
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            createUser: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                ns: settings.init.namespace.key,
                ...mockUser,
              },
            }),
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: 'xxxx',
                ns: settings.init.namespace.key,
                ...mockUser,
              },
            }),
            listUsers: jest.fn().mockResolvedValue({
              data: [
                { id: 'xxxx', ns: settings.init.namespace.key, ...mockUser },
              ],
              headers: {
                'x-total-count': 3,
              },
            }),
          },
        },
      ],
    }).compile();

    inboxMessageService = module.get<InboxMessageService>(InboxMessageService);
    publishMessageProcessor = module.get<PublishMessageProcessor>(
      PublishMessageProcessor,
    );
  });

  afterAll(async () => {
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(publishMessageProcessor).toBeDefined();
  });

  describe('processByPublishMessage', () => {
    it('should create inbox message', async () => {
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

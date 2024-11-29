import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model, Types } from 'mongoose';

import { settings } from 'src/config';
import {
  MessageType,
  PublishMessage,
  PublishMessageSchema,
  PublishMessageStatus,
} from 'src/publish-message';
import { UserService } from 'src/user';

import { CreateManyInboxMessageDto } from './dto/create-many-inbox-message.dto';
import {
  InboxMessage,
  InboxMessageSchema,
  InboxMessageStatus,
} from './entities/inbox-message.entity';
import { InboxMessageService } from './inbox-message.service';

const mockPublishMessageId = new Types.ObjectId().toString();
const mockManyInboxMessage = (): CreateManyInboxMessageDto => [
  {
    uid: 'test-uid-1',
    type: MessageType.VD_REPORT_CREATED,
    title: 'start9',
    subtitle: 'sub start',
    publishMessage: mockPublishMessageId,
  },
  {
    uid: 'test-uid-2',
    type: MessageType.VD_REPORT_CREATED,
    title: 'start9',
    subtitle: 'sub start',
    publishMessage: mockPublishMessageId,
  },
  {
    uid: 'test-uid-3',
    type: MessageType.VD_REPORT_CREATED,
    title: 'start9',
    subtitle: 'sub start',
    publishMessage: mockPublishMessageId,
  },
];

const mockPublishMessage = (): PublishMessage => ({
  id: mockPublishMessageId,
  title: 'test-tile-1',
  type: MessageType.VD_REPORT_CREATED,
  subtitle: 'test-subtitle-1',
  status: PublishMessageStatus.CREATED,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-inbox-message-service-test`;

describe('InboxMessageService', () => {
  let inboxMessageService: InboxMessageService;
  let mongoConnection: Connection;
  let inboxMessageModel: Model<InboxMessage>;
  let publishMessageModel: Model<PublishMessage>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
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
        InboxMessageService,
        {
          provide: getModelToken(InboxMessage.name),
          useValue: inboxMessageModel,
        },
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: 'test-uid-1',
                ns: settings.init.namespace.key,
                scope: 'scope',
              },
            }),
          },
        },
      ],
    }).compile();

    inboxMessageService = module.get<InboxMessageService>(InboxMessageService);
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

  it('should be defined', () => {
    expect(inboxMessageService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createByPublishMessage', () => {
    it('should create inbox message', async () => {
      publishMessageModel.create(mockPublishMessage());
      await inboxMessageService.createMany(mockManyInboxMessage());
      const inboxMessages = await inboxMessageService.list({});
      expect(inboxMessages).toBeDefined();
      expect(inboxMessages).toHaveLength(3);
    });
  });

  describe('listInboxMessage', () => {
    it('should list array of inbox messages', async () => {
      publishMessageModel.create(mockPublishMessage());
      await inboxMessageService.createMany(mockManyInboxMessage());
      const inboxMessages = await inboxMessageService.list({});
      expect(inboxMessages).toBeDefined();
      expect(inboxMessages).toHaveLength(3);
    });
  });

  describe('countInboxMessage', () => {
    it('should return count of inbox messages', async () => {
      publishMessageModel.create(mockPublishMessage());
      await inboxMessageService.createMany(mockManyInboxMessage());
      const count = await inboxMessageService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getInboxMessage', () => {
    it('should return inbox message when there is one', async () => {
      const toBeCreated = mockManyInboxMessage();
      publishMessageModel.create(mockPublishMessage());
      await inboxMessageService.createMany(mockManyInboxMessage());
      const inboxMessages = await inboxMessageService.list({});
      const id = inboxMessages[0].id;
      const found = await inboxMessageService.get(id);
      expect(found).toBeDefined();
      expect(found.title).toBe(toBeCreated[0].title);
    });
  });

  describe('readInboxMessage', () => {
    it('should read inbox message when there is one', async () => {
      publishMessageModel.create(mockPublishMessage());
      await inboxMessageService.createMany(mockManyInboxMessage());
      const inboxMessages = await inboxMessageService.list({});
      const id = inboxMessages[0].id;
      const read = await inboxMessageService.read(id);
      expect(read).toBeDefined();
      expect(read.status).toBe(InboxMessageStatus.READ);
    });
  });
});

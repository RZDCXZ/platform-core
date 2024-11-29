import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { UserService } from 'src/user';

import { CreatePublishMessageDto } from './dto/create-publish-message.dto';
import {
  MessageType,
  PublishMessage,
  PublishMessageSchema,
} from './entities/publish-message.entity';
import { PublishMessageService } from './publish-message.service';

const mockUid = 'test-uid-1';
const mockPublishMessage = (): CreatePublishMessageDto => ({
  title: 'test-tile-1',
  type: MessageType.VD_REPORT_CREATED,
  subtitle: 'test-subtitle-1',
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-publish-message-test`;

describe('PublishMessageService', () => {
  let publishMessageService: PublishMessageService;
  let mongoConnection: Connection;
  let publishMessageModel: Model<PublishMessage>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    publishMessageModel = mongoConnection.model<PublishMessage>(
      PublishMessage.name,
      PublishMessageSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishMessageService,
        {
          provide: getModelToken(PublishMessage.name),
          useValue: publishMessageModel,
        },
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: mockUid,
                ns: settings.init.namespace.key,
                scope: 'scope',
              },
            }),
          },
        },
      ],
    }).compile();

    publishMessageService = module.get<PublishMessageService>(
      PublishMessageService,
    );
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
    expect(publishMessageService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createPublishMessage', () => {
    it('should create a publish message', async () => {
      const toBeCreated = mockPublishMessage();
      const publishMessage = await publishMessageService.create(
        toBeCreated,
        mockUid,
      );
      expect(publishMessage).toBeDefined();
      expect(publishMessage).toMatchObject(toBeCreated);
    });
  });

  describe('listPublishMessage', () => {
    it('should list array of publish messages', async () => {
      await publishMessageService.create(mockPublishMessage(), mockUid);
      await publishMessageService.create(mockPublishMessage(), mockUid);
      await publishMessageService.create(mockPublishMessage(), mockUid);
      const publishMessages = await publishMessageService.list({});
      expect(publishMessages).toBeDefined();
      expect(publishMessages).toHaveLength(3);
    });
  });

  describe('countPublishMessage', () => {
    it('should return count of publish messages', async () => {
      await publishMessageService.create(mockPublishMessage(), mockUid);
      await publishMessageService.create(mockPublishMessage(), mockUid);
      await publishMessageService.create(mockPublishMessage(), mockUid);
      const count = await publishMessageService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getPublishMessage', () => {
    it('should return device when there is one', async () => {
      const toBeCreated = mockPublishMessage();
      const publishMessage = await publishMessageService.create(
        toBeCreated,
        mockUid,
      );
      const found = await publishMessageService.get(publishMessage.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });
});

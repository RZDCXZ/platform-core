import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { UserService } from 'src/user';

import { CreateFeedbackDto } from './dto/create-feedback.dto';
import {
  Feedback,
  FeedbackSchema,
  FeedbackType,
} from './entities/feedback.entity';
import { FeedbackService } from './feedback.service';

const mockFeedback = (): CreateFeedbackDto => ({
  type: FeedbackType.APP_WISH_LIST,
  uid: new ObjectId().toString(),
  content: 'content',
});
describe('FeedbackService', () => {
  let feedbackService: FeedbackService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let feedbackModel: Model<Feedback>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    mongoConnection = (await connect(uri)).connection;
    feedbackModel = mongoConnection.model<Feedback>(
      Feedback.name,
      FeedbackSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeedbackService,
        {
          provide: getModelToken(Feedback.name),
          useValue: feedbackModel,
        },
        UserService,
        {
          provide: 'AUTH_CLIENT',
          useValue: {
            getUser: jest.fn().mockResolvedValue({
              data: {
                id: new ObjectId().toString(),
                ns: settings.init.namespace.key,
                scope: 'scope',
              },
            }),
          },
        },
      ],
    }).compile();

    feedbackService = module.get<FeedbackService>(FeedbackService);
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
    expect(feedbackModel).toBeDefined();
  });

  describe('createFeedback', () => {
    it('should create a feedback', async () => {
      const toBeCreated = mockFeedback();
      const feedback = await feedbackService.create(toBeCreated);

      expect(feedback).toBeDefined();
      expect(feedback).toMatchObject(toBeCreated);
    });
  });

  describe('updateFeedback', () => {
    it('should update a feedback', async () => {
      const toBeCreated = mockFeedback();
      const feedback = await feedbackService.create(toBeCreated);
      const updateDoc = { content: 'content2' };
      const updated = await feedbackService.update(feedback.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe('listFeedback', () => {
    it('should list feedback', async () => {
      await feedbackService.create(mockFeedback());
      await feedbackService.create(mockFeedback());
      await feedbackService.create(mockFeedback());
      const feedback = await feedbackService.list({});
      expect(feedback).toBeDefined();
      expect(feedback).toHaveLength(3);
    });
  });

  describe('countFeedback', () => {
    it('should count feedback', async () => {
      await feedbackService.create(mockFeedback());
      await feedbackService.create(mockFeedback());
      await feedbackService.create(mockFeedback());
      const count = await feedbackService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getFeedback', () => {
    it('should get a feedback', async () => {
      const toBeCreated = mockFeedback();
      const feedback = await feedbackService.create(toBeCreated);
      const found = await feedbackService.get(feedback.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe('deleteFeedback', () => {
    it('should delete a feedback', async () => {
      const toBeCreated = mockFeedback();
      const feedback = await feedbackService.create(toBeCreated);
      const deleted = await feedbackService.delete(feedback.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});

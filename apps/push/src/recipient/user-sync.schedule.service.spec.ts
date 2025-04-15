import { faker } from '@faker-js/faker';
import { getUser, listUsers } from '@haivivi/auth-sdk-ts-fetch';
import { getPartner } from '@haivivi/portal-sdk-ts-fetch';
import { getQueueToken } from '@nestjs/bull';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { CRON_RECIPIENT_USER_SYNC } from 'src/config/constants';
import { MessageType } from 'src/message/entities/message.entity';
import { CreateProjectDto } from 'src/project/dto/create-project.dto';
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from 'src/project/entities/project.entity';
import { ProjectService } from 'src/project/project.service';

import { CreateRecipientDto } from './dto/create-recipient.dto';
import { Recipient, RecipientSchema } from './entities/recipient.entity';
import { RecipientService } from './recipient.service';
import { UserSyncScheduleService } from './user-sync.schedule.service';

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-user-sync-schedule-service-test`;
jest.mock('@haivivi/auth-sdk-ts-fetch', () => ({
  getUser: jest.fn(),
  listUsers: jest.fn(),
}));

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: 'haivivi.cn',
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockRecipient = (
  projectId: string,
  userId: string,
): CreateRecipientDto => ({
  projectId,
  userId,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  language: [],
  deviceTokens: [faker.string.alphanumeric()],
  lastActiveTime: faker.date.past(),
  tags: [faker.string.alphanumeric()],
  preferences: {
    notification: {
      allowedNotificationTypes: [MessageType.ACC_LOGIN],
      blockedNotificationTypes: [MessageType.ACC_SECURITY],
      doNotDisturbStart: faker.date.past(),
      doNotDisturbEnd: faker.date.future(),
      doNotDisturbTimeZone: 'Asia/Shanghai',
    },
  },
  createBy: new ObjectId().toString(),
});

const mockUsers = [
  {
    id: new ObjectId().toString(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    language: 'zh-CN',
  },
  {
    id: new ObjectId().toString(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    language: 'en-US',
  },
  {
    id: new ObjectId().toString(),
    phone: faker.phone.number(),
    email: faker.internet.email(),
    language: 'fr-FR',
  },
];

jest.mock('@haivivi/portal-sdk-ts-fetch', () => ({
  getPartner: jest.fn(),
}));

describe('UserSyncScheduleService', () => {
  let userSyncScheduleService: UserSyncScheduleService;
  let recipientService: RecipientService;
  let projectService: ProjectService;
  let mongoConnection: Connection;
  let recipientModel: Model<Recipient>;
  let projectModel: Model<Project>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserSyncScheduleService,
        RecipientService,
        {
          provide: getModelToken(Recipient.name),
          useValue: recipientModel,
        },
        {
          provide: getQueueToken(CRON_RECIPIENT_USER_SYNC),
          useValue: {
            add: jest.fn(),
          },
        },
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
      ],
    }).compile();

    userSyncScheduleService = module.get<UserSyncScheduleService>(
      UserSyncScheduleService,
    );
    recipientService = module.get<RecipientService>(RecipientService);
    projectService = module.get<ProjectService>(ProjectService);

    (listUsers as jest.Mock).mockResolvedValue({
      data: mockUsers,
      response: {
        status: 200,
      },
    });
    (getUser as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });
    (getPartner as jest.Mock).mockResolvedValue({
      data: {},
      response: {
        status: 200,
      },
    });
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(recipientModel).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('syncUserData ', () => {
    it('should sync user data', async () => {
      const project = await projectService.create(mockProject('key'));
      for (const user of mockUsers) {
        await recipientService.create(mockRecipient(project.id, user.id));
      }
      await userSyncScheduleService.syncUserData();
      const recipients = await recipientService.list({});
      expect(recipients).toHaveLength(3);
      for (const recipient of recipients) {
        const user = mockUsers.find((u) => u.id === recipient.userId);
        expect(recipient).toMatchObject({
          email: user?.email,
          phone: user?.phone,
          language: [user?.language],
        });
      }
    });
  });
});

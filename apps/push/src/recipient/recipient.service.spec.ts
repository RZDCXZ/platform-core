import { faker } from '@faker-js/faker';
import { getUser } from '@haivivi/auth-sdk-ts-fetch';
import { getPartner } from '@haivivi/portal-sdk-ts-fetch';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import { MessageType } from 'src/message/entities/message.entity';
import { CreateProjectDto } from 'src/project/dto/create-project.dto';
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from 'src/project/entities/project.entity';
import { ProjectService } from 'src/project/project.service';

import { CreateRecipientDto } from './dto/create-recipient.dto';
import { UpdateRecipientDto } from './dto/update-recipient.dto';
import { Recipient, RecipientSchema } from './entities/recipient.entity';
import { RecipientService } from './recipient.service';

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: 'haivivi.cn',
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockRecipient = (projectId: string): CreateRecipientDto => ({
  userId: new ObjectId().toString(),
  projectId,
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

const phone = faker.phone.number();
const email = faker.internet.email();
const language = 'zh-CN';

jest.mock('@haivivi/auth-sdk-ts-fetch', () => ({
  getNamespace: jest.fn(),
  getUser: jest.fn(),
}));

jest.mock('@haivivi/portal-sdk-ts-fetch', () => ({
  getPartner: jest.fn(),
}));

describe('RecipientService', () => {
  let recipientService: RecipientService;
  let projectService: ProjectService;
  let mongoConnection: Connection;
  let recipientModel: Model<Recipient>;
  let projectModel: Model<Project>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-recipient-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        RecipientService,
        {
          provide: getModelToken(Recipient.name),
          useValue: recipientModel,
        },
      ],
    }).compile();

    recipientService = module.get<RecipientService>(RecipientService);
    projectService = module.get<ProjectService>(ProjectService);

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        phone,
        email,
        language,
      },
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

  // 所有测试完成后清理数据库连接
  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
  });

  // 每个测试用例后清理数据
  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection?.deleteMany({});
    }
  });

  // 验证服务和模型是否正确定义
  it('should be defined', () => {
    expect(recipientModel).toBeDefined();
    expect(recipientService).toBeDefined();
  });

  describe('createRecipient', () => {
    it('should create a recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      const toBeCreated = mockRecipient(project.id);
      const recipient = await recipientService.create(toBeCreated);
      expect(recipient).toBeDefined();
      expect(recipient).toMatchObject(toBeCreated);
    });
  });

  describe('updateRecipient', () => {
    it('should update a recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      const updateDto: UpdateRecipientDto = {
        phone: faker.phone.number(),
      };
      const updated = await recipientService.update(recipient.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.phone).toBe(updateDto.phone);
    });
  });

  describe('listRecipient', () => {
    it('should list recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      const recipients = await recipientService.list({});
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(3);
    });

    it('should list recipient include deleted', async () => {
      const project = await projectService.create(mockProject('key'));
      const channel1 = await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      let recipients = await recipientService.list({});
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(3);

      await recipientService.delete(channel1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      recipients = await recipientService.list({});
      expect(recipients).toHaveLength(2);

      recipients = await recipientService.list({ withDeleted: true });
      expect(recipients).toHaveLength(3);
    });

    it('should list recipient only deleted', async () => {
      const project = await projectService.create(mockProject('key'));
      const recipient1 = await recipientService.create(
        mockRecipient(project.id),
      );
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      let recipients = await recipientService.list({});
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(3);

      await recipientService.delete(recipient1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      recipients = await recipientService.list({});
      expect(recipients).toHaveLength(2);

      recipients = await recipientService.list({ onlyDeleted: true });
      expect(recipients).toHaveLength(1);
    });
  });

  describe('countRecipient', () => {
    it('should count recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      const count = await recipientService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getRecipient', () => {
    it('should get a recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      const created = await recipientService.create(mockRecipient(project.id));
      const found = await recipientService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it('should return null for non-existent recipient', async () => {
      const found = await recipientService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });
  });

  describe('deleteRecipient', () => {
    it('should delete a recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      await recipientService.delete(recipient.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await recipientModel.findById(recipient.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe('restoreRecipient', () => {
    it('should restore a recipient', async () => {
      const project = await projectService.create(mockProject('key'));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      await recipientService.delete(recipient.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await recipientModel.findById(recipient.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await recipientService.restore(recipient.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });

  describe('syncUser', () => {
    it('should sync user', async () => {
      const project = await projectService.create(mockProject('key'));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      await recipientService.syncUser(recipient.userId);

      const syncResult = await recipientModel.findById(recipient.id);
      expect(syncResult).toMatchObject({
        email,
        phone,
        language: [language],
      });
    });
  });
});

import { faker } from '@faker-js/faker';
import { listUsers } from '@haivivi/auth-sdk-ts-fetch';
import { getPartner } from '@haivivi/portal-sdk-ts-fetch';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import {
  Message,
  MessagePushActionEnum,
  MessageSchema,
  MessageStatus,
  MessageType,
} from 'src/message/entities/message.entity';
import { CreateProjectDto } from 'src/project/dto/create-project.dto';
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from 'src/project/entities/project.entity';
import { ProjectService } from 'src/project/project.service';

import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessageService } from './message.service';

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: 'haivivi.cn',
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockMessage = (projectId: string): CreateMessageDto => ({
  projectId,
  status: MessageStatus.DRAFT,
  type: MessageType.ACC_LOGIN,
  title: faker.string.alphanumeric(),
  contents: {
    appPush: [
      {
        languageCode: 'zh-CN',
        title: faker.string.alphanumeric(),
        body: faker.string.alphanumeric(),
        icon: faker.string.alphanumeric(),
        imageUrl: faker.string.alphanumeric(),
        sound: faker.string.alphanumeric(),
        badge: faker.number.int({ min: 0, max: 100 }),
        action: MessagePushActionEnum.INTERNAL_ACTION,
        displayType: 'type',
        displayStyle: 'style',
      },
    ],
  },
  scheduledAt: faker.date.future(),
  expiresAt: faker.date.future(),
  recipients: {
    userIds: mockUsers.map((u) => u.id),
  },
});

const mockUsers = [
  {
    id: new ObjectId().toString(),
  },
  {
    id: new ObjectId().toString(),
  },
];

jest.mock('@haivivi/auth-sdk-ts-fetch', () => ({
  listUsers: jest.fn(),
}));

jest.mock('@haivivi/portal-sdk-ts-fetch', () => ({
  getPartner: jest.fn(),
}));

describe('MessageService', () => {
  let messageService: MessageService;
  let projectService: ProjectService;
  let mongoConnection: Connection;
  let messageModel: Model<Message>;
  let projectModel: Model<Project>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-message-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    messageModel = mongoConnection.model<Message>(Message.name, MessageSchema);
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        MessageService,
        {
          provide: getModelToken(Message.name),
          useValue: messageModel,
        },
      ],
    }).compile();

    messageService = module.get<MessageService>(MessageService);
    projectService = module.get<ProjectService>(ProjectService);

    (listUsers as jest.Mock).mockResolvedValue({
      data: mockUsers,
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
    expect(messageModel).toBeDefined();
    expect(messageService).toBeDefined();
  });

  describe('createMessage', () => {
    it('should create a message', async () => {
      const project = await projectService.create(mockProject('key'));
      const toBeCreated = mockMessage(project.id);
      const message = await messageService.create(toBeCreated);

      expect(message).toBeDefined();
      expect(message).toMatchObject(toBeCreated);
    });
  });

  describe('updateMessage', () => {
    it('should update a message', async () => {
      const project = await projectService.create(mockProject('key'));
      const message = await messageService.create(mockMessage(project.id));
      const updateDto: UpdateMessageDto = {
        title: 'title',
        updateBy: new ObjectId().toString(),
      };
      const updated = await messageService.update(message.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.title).toBe(updateDto.title);
    });
  });

  describe('listTitle', () => {
    it('should list title', async () => {
      const project = await projectService.create(mockProject('key'));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));

      const titles = await messageService.list({});
      expect(titles).toBeDefined();
      expect(titles).toHaveLength(3);
    });

    it('should list title include deleted', async () => {
      const project = await projectService.create(mockProject('key'));
      const message1 = await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));

      let messages = await messageService.list({});
      expect(messages).toBeDefined();
      expect(messages).toHaveLength(3);

      await messageService.delete(message1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      messages = await messageService.list({});
      expect(messages).toHaveLength(2);

      messages = await messageService.list({ withDeleted: true });
      expect(messages).toHaveLength(3);
    });

    it('should list message only deleted', async () => {
      const project = await projectService.create(mockProject('key'));
      const message1 = await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));

      let messages = await messageService.list({});
      expect(messages).toBeDefined();
      expect(messages).toHaveLength(3);

      await messageService.delete(message1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      messages = await messageService.list({});
      expect(messages).toHaveLength(2);

      messages = await messageService.list({ onlyDeleted: true });
      expect(messages).toHaveLength(1);
    });
  });

  describe('countMessage', () => {
    it('should count message', async () => {
      const project = await projectService.create(mockProject('key'));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));
      await messageService.create(mockMessage(project.id));

      const count = await messageService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getMessage', () => {
    it('should get a message', async () => {
      const project = await projectService.create(mockProject('key'));
      const created = await messageService.create(mockMessage(project.id));
      const found = await messageService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it('should return null for non-existent message', async () => {
      const found = await messageService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe('deleteMessage', () => {
    it('should delete a message', async () => {
      const project = await projectService.create(mockProject('key'));
      const message = await messageService.create(mockMessage(project.id));
      await messageService.delete(message.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await messageModel.findById(message.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe('restoreMessage', () => {
    it('should restore message', async () => {
      const project = await projectService.create(mockProject('key'));
      const message = await messageService.create(mockMessage(project.id));
      await messageService.delete(message.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await messageModel.findById(message.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await messageService.restore(message.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

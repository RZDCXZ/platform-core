import { faker } from "@faker-js/faker";
import { getPartner } from "@haivivi/portal-sdk-ts-fetch";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { MessageChannel } from "src/message/entities/message.entity";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from "src/project/entities/project.entity";
import { ProjectService } from "src/project/project.service";
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import {
  Provider,
  ProviderSchema,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";

import { ChannelService } from "./channel.service";
import { CreateChannelDto } from "./dto/create-channel.dto";
import {
  Channel,
  ChannelSchema,
  ChannelStatus,
} from "./entities/channel.entity";

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  partner: "haivivi.cn",
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockProvider = (projectId: string): CreateProviderDto => ({
  projectId,
  status: ProviderStatus.ACTIVE,
  name: faker.string.alphanumeric(),
  type: faker.helpers.arrayElement([
    ProviderType.JIGUANG,
    ProviderType.UMENG,
    ProviderType.HUOSHAN,
  ]),
  code: faker.string.alphanumeric(),
  auth: {
    appKey: faker.string.alphanumeric(),
    appSecret: faker.string.alphanumeric(),
    appId: faker.string.alphanumeric(),
    masterSecret: faker.string.alphanumeric(),
    accessKeyId: faker.string.alphanumeric(),
    accessKeySecret: faker.string.alphanumeric(),
  },
  createBy: new ObjectId().toString(),
});

const mockChannel = (
  projectId: string,
  providerIds: string[],
): CreateChannelDto => ({
  projectId,
  providerIds,
  status: ChannelStatus.ACTIVE,
  type: "APP_PUSH" as MessageChannel,
  name: faker.string.uuid(),
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/portal-sdk-ts-fetch", () => ({
  getPartner: jest.fn(),
}));

describe("ChannelService", () => {
  let channelService: ChannelService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let mongoConnection: Connection;
  let channelModel: Model<Channel>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-channel-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    channelModel = mongoConnection.model<Channel>(Channel.name, ChannelSchema);
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        ProviderService,
        {
          provide: getModelToken(Provider.name),
          useValue: providerModel,
        },
        ChannelService,
        {
          provide: getModelToken(Channel.name),
          useValue: channelModel,
        },
      ],
    }).compile();

    channelService = module.get<ChannelService>(ChannelService);
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);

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
  it("should be defined", () => {
    expect(channelModel).toBeDefined();
    expect(channelService).toBeDefined();
  });

  describe("createChannel", () => {
    it("should create a channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const toBeCreated = mockChannel(project.id, [provider.id]);
      const channel = await channelService.create(toBeCreated);

      const { providerIds, projectId, ...rest } = toBeCreated;

      expect(channel).toBeDefined();
      expect(channel).toMatchObject(rest);
      expect(channel.providers.length).toBe(providerIds!.length);
      channel.providers.forEach((provider) => {
        expect(providerIds).toContain(provider.id);
      });
      expect(channel.project.id).toBe(projectId);
    });
  });

  describe("updateChannel", () => {
    it("should update a channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const channel = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      const updateDto = {
        name: faker.string.alphanumeric(),
        updateBy: new ObjectId().toString(),
      };
      const updated = await channelService.update(channel.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });
  });

  describe("listChannel", () => {
    it("should list channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));

      const channels = await channelService.list({});
      expect(channels).toBeDefined();
      expect(channels).toHaveLength(3);
    });

    it("should list channel include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const channel1 = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));

      let channels = await channelService.list({});
      expect(channels).toBeDefined();
      expect(channels).toHaveLength(3);

      await channelService.delete(channel1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      channels = await channelService.list({});
      expect(channels).toHaveLength(2);

      channels = await channelService.list({ withDeleted: true });
      expect(channels).toHaveLength(3);
    });

    it("should list channel only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const channel1 = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));

      let channels = await channelService.list({});
      expect(channels).toBeDefined();
      expect(channels).toHaveLength(3);

      await channelService.delete(channel1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      channels = await channelService.list({});
      expect(channels).toHaveLength(2);

      channels = await channelService.list({ onlyDeleted: true });
      expect(channels).toHaveLength(1);
    });
  });

  describe("countChannel", () => {
    it("should count channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));
      await channelService.create(mockChannel(project.id, [provider.id]));

      const count = await channelService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getChannel", () => {
    it("should get a channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const created = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      const found = await channelService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent channel", async () => {
      const found = await channelService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe("deleteChannel", () => {
    it("should delete a channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const channel = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      await channelService.delete(channel.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await channelModel.findById(channel.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreChannel", () => {
    it("should restore a channel", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const channel = await channelService.create(
        mockChannel(project.id, [provider.id]),
      );
      await channelService.delete(channel.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await channelModel.findById(channel.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await channelService.restore(channel.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from "src/project/entities/project.entity";
import { ProjectService } from "src/project/project.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ResetPeriod } from "./entities/channel-config/base-channel-config.entity";
import { ChannelType } from "./entities/channel-config/channel-config.entity";
import {
  Provider,
  ProviderSchema,
  ProviderType,
} from "./entities/provider.entity";
import { ProviderService } from "./provider.service";

const mockProvider = (project: string): CreateProviderDto => ({
  project,
  name: faker.string.alphanumeric(),
  type: faker.helpers.arrayElement([
    ProviderType.ALIYUN,
    ProviderType.HUOSHANYUN,
    ProviderType.NODEMAILER,
    ProviderType.POSTMARK,
  ]),
  code: faker.database.mongodbObjectId(),

  createBy: new ObjectId().toString(),
});

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

describe("ProviderService", () => {
  let providerService: ProviderService;
  let projectService: ProjectService;
  let mongoConnection: Connection;
  let providerModel: Model<Provider>;
  let projectModel: Model<Project>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-provider-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
        ProviderService,
        {
          provide: getModelToken(Provider.name),
          useValue: providerModel,
        },
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
      ],
    }).compile();

    providerService = module.get<ProviderService>(ProviderService);
    projectService = module.get<ProjectService>(ProjectService);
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
    expect(providerModel).toBeDefined();
    expect(providerService).toBeDefined();
  });

  describe("createProvider", () => {
    it("should create a provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const toBeCreated = mockProvider(project.id);
      const provider = await providerService.create(toBeCreated);
      const { project: projectId, ...rest } = toBeCreated;

      expect(provider).toBeDefined();
      expect(provider).toMatchObject(rest);
      expect(provider.project.id).toBe(projectId);
    });
  });

  describe("updateProvider", () => {
    it("should update a provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const updateDto = {
        name: faker.string.alphanumeric(),
      };
      const updated = await providerService.update(provider.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });
  });

  // describe("updateProviderStatus", () => {
  //   it("should update a provider status", async () => {
  //     const project = await projectService.create(mockProject("key"));
  //     const provider = await providerService.create(mockProvider(project.id));
  //     const updateDto: UpdateProviderStatusDto = {
  //       status: ProviderStatus.DISABLED,
  //     };
  //     const updated = await providerService.updateStatus(
  //       provider.id,
  //       updateDto,
  //     );

  //     expect(updated).toBeDefined();
  //     expect(updated?.status).toBe(updateDto.status);
  //   });
  // });

  describe("listProvider", () => {
    it.skip("should list providers", async () => {
      const project = await projectService.create(mockProject("key"));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));

      const providers = await providerService.list({});
      expect(providers).toBeDefined();
      expect(providers).toHaveLength(3);
    });

    it("should list providers include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider1 = await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));

      let providers = await providerService.list({});
      expect(providers).toBeDefined();
      expect(providers).toHaveLength(3);

      await providerService.delete(provider1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      providers = await providerService.list({});
      expect(providers).toHaveLength(2);

      providers = await providerService.list({ withDeleted: true });
      expect(providers).toHaveLength(3);
    });

    it("should list providers only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider1 = await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));

      let providers = await providerService.list({});
      expect(providers).toBeDefined();
      expect(providers).toHaveLength(3);

      await providerService.delete(provider1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      providers = await providerService.list({});
      expect(providers).toHaveLength(2);

      providers = await providerService.list({ onlyDeleted: true });
      expect(providers).toHaveLength(1);
    });
  });

  describe("countProvider", () => {
    it("should count providers", async () => {
      const project = await projectService.create(mockProject("key"));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));
      await providerService.create(mockProvider(project.id));

      const count = await providerService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getProvider", () => {
    it("should get a provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const created = await providerService.create(mockProvider(project.id));
      const found = await providerService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent provider", async () => {
      const found = await providerService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe("deleteProvider", () => {
    it("should delete a provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await providerService.delete(provider.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await providerModel.findById(provider.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreProvider", () => {
    it("should restore a provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await providerService.delete(provider.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await providerModel.findById(provider.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await providerService.restore(provider.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });

  describe("getQuotas", () => {
    it("should get quotas", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      // 手动初始化 channelConfig.sms
      provider.channelConfig = {
        sms: {
          enabled: true,
          signatures: ["test"],
          limit: 100,
          used: 10,
          reset: ResetPeriod.DAY,
        },
      };
      await provider.save();
      const quotas = await providerService.getQuotas(provider.id);
      expect(quotas).toBeDefined();
      expect(Array.isArray(quotas)).toBe(true);
      expect(quotas[0]).toMatchObject({
        type: "SMS",
        limit: 100,
        used: 10,
        reset: "DAY",
      });
    });
  });

  describe("updateQuotas", () => {
    it("should update quotas", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      // 初始化 channelConfig.sms
      provider.channelConfig = {
        sms: {
          enabled: true,
          signatures: ["test"],
          limit: 100,
          used: 10,
          reset: ResetPeriod.DAY,
        },
      };
      await provider.save();
      const updateDto = {
        type: ChannelType.SMS,
        limit: 200,
        used: 20,
        reset: ResetPeriod.MONTH,
      };
      const updated = await providerService.updateQuotas(
        provider.id,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      const quotas = await providerService.getQuotas(provider.id);
      expect(quotas[0]).toMatchObject(updateDto);
    });
  });

  describe("updateChannel", () => {
    it("should update sms channel config", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        sms: {
          enabled: true,
          signatures: ["test"],
          limit: 100,
          used: 10,
          reset: ResetPeriod.DAY,
        },
      };
      await provider.save();
      const updateDto = {
        sms: {
          enabled: false,
          signatures: ["updated"],
          limit: 200,
          used: 20,
          reset: ResetPeriod.MONTH,
        },
      };
      const updated = await providerService.updateChannel(
        provider.id,
        ChannelType.SMS,
        updateDto,
      );
      expect(updated.channelConfig?.sms).toMatchObject(updateDto.sms);
    });

    it("should throw BadRequestException if sms is missing", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await provider.save();
      await expect(
        providerService.updateChannel(provider.id, ChannelType.SMS, {}),
      ).rejects.toThrowError(/sms cannot be empty/);
    });
  });
});

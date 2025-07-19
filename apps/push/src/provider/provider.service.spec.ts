import { faker } from "@faker-js/faker";
import {
  BadRequestException,
  PreconditionFailedException,
} from "@nestjs/common";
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
import { ChannelType } from "./entities/channel-config/channel-config.entity";
import {
  Provider,
  ProviderSchema,
  ProviderStatus,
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
  key: faker.database.mongodbObjectId(),

  createBy: new ObjectId().toString(),
});

const mockProject = (key: string): CreateProjectDto => ({
  key,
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
    it("should list providers", async () => {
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
        },
      };
      await provider.save();
      const quotas = await providerService.getQuotas(provider.id);
      expect(quotas).toBeDefined();
      expect(Array.isArray(quotas)).toBe(true);
      expect(quotas[0]).toMatchObject({
        type: "SMS",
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
        },
      };
      await provider.save();
      const updateDto = {
        type: ChannelType.SMS,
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
        },
      };
      await provider.save();
      const updateDto = {
        sms: {
          enabled: false,
        },
      };
      const updated = await providerService.updateChannel(
        provider.id,
        ChannelType.SMS,
        updateDto,
      );
      expect(updated?.channelConfig?.sms).toMatchObject(updateDto.sms);
    });

    it("should throw BadRequestException if sms is missing", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await provider.save();
      await expect(
        providerService.updateChannel(provider.id, ChannelType.SMS, {}),
      ).rejects.toThrowError(/sms cannot be empty/);
    });

    it("should throw BadRequestException for invalid channelType", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await expect(
        providerService.updateChannel(provider.id, "INVALID_TYPE", {}),
      ).rejects.toThrow(BadRequestException);
    });

    it("should return null when provider not found", async () => {
      const result = await providerService.updateChannel(
        new ObjectId().toString(),
        ChannelType.SMS,
        {
          sms: {
            enabled: true,
          },
        },
      );
      expect(result).toBeNull();
    });
  });

  describe("delete with prop:value format", () => {
    it("should delete provider using prop:value format", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };

      const deleted = await providerService.delete(
        `key:${provider.key}`,
        deleteDto,
      );
      expect(deleted).toBeDefined();
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBe(deleteDto.deleteBy);
    });

    it("should return null for invalid prop:value format", async () => {
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };

      const result = await providerService.delete("invalid_format", deleteDto);
      expect(result).toBeNull();
    });
  });

  describe("restore edge cases", () => {
    it("should throw PreconditionFailedException when trying to restore non-deleted provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      await expect(providerService.restore(provider.id)).rejects.toThrow(
        PreconditionFailedException,
      );
    });

    it("should restore provider using prop:value format", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      await providerService.delete(provider.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const restored = await providerService.restore(`key:${provider.key}`);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should return null for invalid restore format", async () => {
      const result = await providerService.restore("invalid_format");
      expect(result).toBeNull();
    });
  });

  describe("getQuotas edge cases", () => {
    it("should return empty array when provider has no channelConfig", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      const quotas = await providerService.getQuotas(provider.id);
      expect(quotas).toBeDefined();
      expect(Array.isArray(quotas)).toBe(true);
      expect(quotas).toHaveLength(0);
    });

    it("should handle provider not found", async () => {
      const quotas = await providerService.getQuotas(new ObjectId().toString());
      expect(quotas).toBeDefined();
      expect(Array.isArray(quotas)).toBe(true);
      expect(quotas).toHaveLength(0);
    });
  });

  describe("updateQuotas edge cases", () => {
    it("should handle provider with no matching channel config", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      const updateDto = {
        type: ChannelType.SMS,
      };

      const result = await providerService.updateQuotas(provider.id, updateDto);
      expect(result).toEqual(updateDto);
    });

    it("should handle provider not found", async () => {
      const updateDto = {
        type: ChannelType.SMS,
      };

      const result = await providerService.updateQuotas(
        new ObjectId().toString(),
        updateDto,
      );
      expect(result).toEqual(updateDto);
    });
  });

  describe("getByEmailType", () => {
    it("should return provider for email channel type", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        email: {
          enabled: true,
          outbox: "test@example.com",
        },
      };
      await provider.save();

      const result = await providerService.getByEmailType("email", project.id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return provider for marketEmail channel type", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        marketEmail: {
          enabled: true,
          outbox: "market@example.com",
        },
      };
      await provider.save();

      const result = await providerService.getByEmailType(
        "marketEmail",
        project.id,
      );

      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return null when no provider found for project", async () => {
      const result = await providerService.getByEmailType(
        "email",
        new ObjectId().toString(),
      );

      expect(result).toBeNull();
    });

    it("should return null when provider has no matching email config", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      // Provider has no email channelConfig
      await provider.save();

      const result = await providerService.getByEmailType("email", project.id);

      expect(result).toBeNull();
    });
  });

  describe("channelType filtering in list", () => {
    it("should filter providers by MKTSMS channel type", async () => {
      const project = await projectService.create(mockProject("key"));

      // Create provider with marketSms config
      const provider1 = await providerService.create(mockProvider(project.id));
      provider1.channelConfig = {
        marketSms: { enabled: true },
      };
      await provider1.save();

      // Create provider with sms config
      const provider2 = await providerService.create(mockProvider(project.id));
      provider2.channelConfig = {
        sms: { enabled: true },
      };
      await provider2.save();

      const result = await providerService.list({
        channelType: [ChannelType.MKTSMS],
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe(provider1.id);
    });

    it("should filter providers by EMAIL channel type", async () => {
      const project = await projectService.create(mockProject("key"));

      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        email: {
          enabled: true,
          outbox: "test@example.com",
        },
      };
      await provider.save();

      const result = await providerService.list({
        channelType: [ChannelType.EMAIL],
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe(provider.id);
    });

    it("should filter providers by MKTEMAIL channel type", async () => {
      const project = await projectService.create(mockProject("key"));

      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        marketEmail: {
          enabled: true,
          outbox: "market@example.com",
        },
      };
      await provider.save();

      const result = await providerService.list({
        channelType: [ChannelType.MKTEMAIL],
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe(provider.id);
    });

    it("should filter providers by APPPUSH channel type", async () => {
      const project = await projectService.create(mockProject("key"));

      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          ios: { enabled: true },
        },
      };
      await provider.save();

      const result = await providerService.list({
        channelType: [ChannelType.APPPUSH],
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe(provider.id);
    });

    it("should handle multiple channelTypes as array", async () => {
      const project = await projectService.create(mockProject("key"));

      const provider1 = await providerService.create(mockProvider(project.id));
      provider1.channelConfig = {
        sms: { enabled: true },
      };
      await provider1.save();

      const provider2 = await providerService.create(mockProvider(project.id));
      provider2.channelConfig = {
        email: {
          enabled: true,
          outbox: "test@example.com",
        },
      };
      await provider2.save();

      const result = await providerService.list({
        channelType: [ChannelType.SMS, ChannelType.EMAIL],
      });
      expect(result).toHaveLength(2);
    });

    it("should handle unknown channelType gracefully", async () => {
      const project = await projectService.create(mockProject("key"));
      await providerService.create(mockProvider(project.id));

      const result = await providerService.list({ channelType: [] });
      expect(result).toHaveLength(1);
    });
  });

  describe("getByTemplateId", () => {
    it("should return provider when template exists and SMS is enabled", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        sms: { enabled: true },
      };
      await provider.save();

      // Create SMS template with provider reference
      const template = new smsTemplateModel({
        name: faker.string.alphanumeric(),
        provider: provider._id,
        createBy: new ObjectId().toString(),
      });
      await template.save();

      const result = await providerService.getByTemplateId(
        ChannelType.SMS,
        template.id,
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return provider when template exists and MKTSMS is enabled", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        marketSms: { enabled: true },
      };
      await provider.save();

      // Create SMS template with provider reference
      const template = new smsTemplateModel({
        name: faker.string.alphanumeric(),
        provider: provider._id,
        createBy: new ObjectId().toString(),
      });
      await template.save();

      const result = await providerService.getByTemplateId(
        ChannelType.MKTSMS,
        template.id,
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return null when template does not exist", async () => {
      const result = await providerService.getByTemplateId(
        ChannelType.SMS,
        new ObjectId().toString(),
      );
      expect(result).toBeNull();
    });

    it("should return null when template exists but channel is not enabled", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        sms: { enabled: false },
      };
      await provider.save();

      // Create SMS template with provider reference
      const template = new smsTemplateModel({
        name: faker.string.alphanumeric(),
        provider: provider._id,
        createBy: new ObjectId().toString(),
      });
      await template.save();

      const result = await providerService.getByTemplateId(
        ChannelType.SMS,
        template.id,
      );
      expect(result).toBeNull();
    });

    it("should return null when template exists but no matching channel config", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      // No channel config set
      await provider.save();

      // Create SMS template with provider reference
      const template = new smsTemplateModel({
        name: faker.string.alphanumeric(),
        provider: provider._id,
        createBy: new ObjectId().toString(),
      });
      await template.save();

      const result = await providerService.getByTemplateId(
        ChannelType.SMS,
        template.id,
      );
      expect(result).toBeNull();
    });
  });

  describe("getAppPushProviderByPlatform", () => {
    it("should return provider for iOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          ios: { enabled: true },
        },
      };
      await provider.save();

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "ios",
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return provider for Android platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          android: { enabled: true },
        },
      };
      await provider.save();

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "android",
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return provider for HarmonyOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          harmony: { enabled: true },
        },
      };
      await provider.save();

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "harmonyos",
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });

    it("should return null for unsupported platform", async () => {
      const project = await projectService.create(mockProject("key"));
      await providerService.create(mockProvider(project.id));

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "unsupported",
      );
      expect(result).toBeNull();
    });

    it("should return null when no provider found for platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          android: { enabled: false }, // disabled
        },
      };
      await provider.save();

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "android",
      );
      expect(result).toBeNull();
    });

    it("should handle case insensitive platform names", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          enabled: true,
          ios: { enabled: true },
        },
      };
      await provider.save();

      const result = await providerService.getAppPushProviderByPlatform(
        project.id,
        "IOS",
      );
      expect(result).toBeDefined();
      expect(result?.id).toBe(provider.id);
    });
  });

  describe("isProviderSupportPlatform", () => {
    it("should return true for supported iOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          ios: { enabled: true },
        },
      };

      const result = providerService.isProviderSupportPlatform(provider, "ios");
      expect(result).toBe(true);
    });

    it("should return false for unsupported iOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          ios: { enabled: false },
        },
      };

      const result = providerService.isProviderSupportPlatform(provider, "ios");
      expect(result).toBe(false);
    });

    it("should return true for supported Android platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          android: { enabled: true },
        },
      };

      const result = providerService.isProviderSupportPlatform(
        provider,
        "android",
      );
      expect(result).toBe(true);
    });

    it("should return false for unsupported Android platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          android: { enabled: false },
        },
      };

      const result = providerService.isProviderSupportPlatform(
        provider,
        "android",
      );
      expect(result).toBe(false);
    });

    it("should return true for supported HarmonyOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          harmony: { enabled: true },
        },
      };

      const result = providerService.isProviderSupportPlatform(
        provider,
        "harmonyos",
      );
      expect(result).toBe(true);
    });

    it("should return false for unsupported HarmonyOS platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          harmony: { enabled: false },
        },
      };

      const result = providerService.isProviderSupportPlatform(
        provider,
        "harmonyos",
      );
      expect(result).toBe(false);
    });

    it("should return false for unknown platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          ios: { enabled: true },
        },
      };

      const result = providerService.isProviderSupportPlatform(
        provider,
        "unknown",
      );
      expect(result).toBe(false);
    });

    it("should return false when no appPush config exists", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      // No channelConfig set

      const result = providerService.isProviderSupportPlatform(provider, "ios");
      expect(result).toBe(false);
    });

    it("should handle case insensitive platform names", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      provider.channelConfig = {
        appPush: {
          ios: { enabled: true },
        },
      };

      const result = providerService.isProviderSupportPlatform(provider, "IOS");
      expect(result).toBe(true);
    });
  });

  describe("update method with prop:value format", () => {
    it("should update provider using prop:value format", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      const updateDto = {
        name: faker.string.alphanumeric(),
      };

      const updated = await providerService.update(
        `key:${provider.key}`,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });

    it("should return null for invalid prop:value format in update", async () => {
      const updateDto = {
        name: faker.string.alphanumeric(),
      };

      const result = await providerService.update("invalid_format", updateDto);
      expect(result).toBeNull();
    });
  });

  describe("updateStatus with prop:value format", () => {
    it("should update status using prop:value format", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));

      const updateStatusDto = {
        status: ProviderStatus.DISABLED,
      };

      const updated = await providerService.updateStatus(
        `key:${provider.key}`,
        updateStatusDto,
      );
      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateStatusDto.status);
    });

    it("should return null for invalid prop:value format in updateStatus", async () => {
      const updateStatusDto = {
        status: ProviderStatus.DISABLED,
      };

      const result = await providerService.updateStatus(
        "invalid_format",
        updateStatusDto,
      );
      expect(result).toBeNull();
    });
  });
});

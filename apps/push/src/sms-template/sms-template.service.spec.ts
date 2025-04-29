import { faker } from "@faker-js/faker";
import { getPartner } from "@haivivi/portal-sdk-ts-fetch";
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
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import {
  Provider,
  ProviderSchema,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";

import { CreateSMSTemplateDto } from "./dto/create-sms-template.dto";
import {
  SMSTemplate,
  SMSTemplateSchema,
  SMSTemplateType,
} from "./entities/sms-template.entity";
import { SMSTemplateService } from "./sms-template.service";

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

const mockSMSTemplate = (
  projectId: string,
  providerId: string,
): CreateSMSTemplateDto => ({
  type: SMSTemplateType.CAPTCHA,
  projectId,
  providerId,
  providerTemplateId: faker.string.alphanumeric(),
  name: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/portal-sdk-ts-fetch", () => ({
  getPartner: jest.fn(),
}));

describe("SMSTemplateService", () => {
  let smsTemplateService: SMSTemplateService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let mongoConnection: Connection;
  let smsTemplateModel: Model<SMSTemplate>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-sms-template-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SMSTemplateService,
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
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
      ],
    }).compile();

    smsTemplateService = module.get<SMSTemplateService>(SMSTemplateService);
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
    expect(smsTemplateModel).toBeDefined();
    expect(smsTemplateService).toBeDefined();
  });

  describe("createSMSTemplate", () => {
    it("should create a smsTemplate", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const toBeCreated = mockSMSTemplate(project.id, provider.id);
      const smsTemplate = await smsTemplateService.create(toBeCreated);

      const { projectId, ...rest } = toBeCreated;
      expect(smsTemplate).toBeDefined();
      expect(smsTemplate).toMatchObject(rest);
      expect(smsTemplate.project.id).toBe(projectId);
    });
  });

  describe("updateSMSTemplate", () => {
    it("should update a smsTemplate", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const updateDto = {
        name: faker.string.alphanumeric(),
      };
      const updated = await smsTemplateService.update(
        smsTemplate.id,

        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });
  });

  describe("listSMSTemplate", () => {
    it("should list smsTemplates", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));

      const smsTemplates = await smsTemplateService.list({});
      expect(smsTemplates).toBeDefined();
      expect(smsTemplates).toHaveLength(3);
    });

    it("should list smsTemplate include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsTemplate1 = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));

      let smsTemplates = await smsTemplateService.list({});
      expect(smsTemplates).toBeDefined();
      expect(smsTemplates).toHaveLength(3);

      await smsTemplateService.delete(smsTemplate1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      smsTemplates = await smsTemplateService.list({});
      expect(smsTemplates).toHaveLength(2);

      smsTemplates = await smsTemplateService.list({ withDeleted: true });
      expect(smsTemplates).toHaveLength(3);
    });

    it("should list smsTemplate only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsTemplate1 = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));

      let smsTemplates = await smsTemplateService.list({});
      expect(smsTemplates).toBeDefined();
      expect(smsTemplates).toHaveLength(3);

      await smsTemplateService.delete(smsTemplate1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      smsTemplates = await smsTemplateService.list({});
      expect(smsTemplates).toHaveLength(2);

      smsTemplates = await smsTemplateService.list({ onlyDeleted: true });
      expect(smsTemplates).toHaveLength(1);
    });
  });

  describe("countSMSTemplate", () => {
    it("should count smsTemplates", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));
      await smsTemplateService.create(mockSMSTemplate(project.id, provider.id));

      const count = await smsTemplateService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getSMSTemplate", () => {
    it("should get a smsTemplate", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const created = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      const found = await smsTemplateService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent smsTemplate", async () => {
      const found = await smsTemplateService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });
  });

  describe("deleteSMSTemplate", () => {
    it("should delete a smsTemplate", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      await smsTemplateService.delete(smsTemplate.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await smsTemplateModel.findById(smsTemplate.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreSMSTemplate", () => {
    it("should restore a smsTemplate", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsTemplate = await smsTemplateService.create(
        mockSMSTemplate(project.id, provider.id),
      );
      await smsTemplateService.delete(smsTemplate.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await smsTemplateModel.findById(smsTemplate.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await smsTemplateService.restore(smsTemplate.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

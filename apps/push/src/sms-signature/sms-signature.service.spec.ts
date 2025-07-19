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
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import {
  Provider,
  ProviderSchema,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";

import { CreateSMSSignatureDto } from "./dto/create-sms-signature.dto";
import {
  SMSSignature,
  SMSSignatureSchema,
} from "./entities/sms-signature.entity";
import { SMSSignatureService } from "./sms-signature.service";

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockProvider = (project: string): CreateProviderDto => ({
  project,
  name: faker.string.alphanumeric(),
  type: faker.helpers.arrayElement([
    ProviderType.ALIYUN,
    ProviderType.HUOSHANYUN,
    ProviderType.NODEMAILER,
    ProviderType.POSTMARK,
  ]),
  key: faker.string.alphanumeric(),

  createBy: new ObjectId().toString(),
});

const mockSMSSignature = (
  project: string,
  provider: string,
): CreateSMSSignatureDto => ({
  project,
  provider,
  signatureId: faker.string.alphanumeric(),
  name: `${Date.now()}-${faker.string.alphanumeric(16)}`,
  description: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

describe("SMSSignatureService", () => {
  let smsSignatureService: SMSSignatureService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let mongoConnection: Connection;
  let smsSignatureModel: Model<SMSSignature>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-sms-signature-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    smsSignatureModel = mongoConnection.model<SMSSignature>(
      SMSSignature.name,
      SMSSignatureSchema,
    );
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SMSSignatureService,
        {
          provide: getModelToken(SMSSignature.name),
          useValue: smsSignatureModel,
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
        {
          provide: getModelToken(SMSTemplate.name),
          useValue: smsTemplateModel,
        },
      ],
    }).compile();

    smsSignatureService = module.get<SMSSignatureService>(SMSSignatureService);
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);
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
    expect(smsSignatureModel).toBeDefined();
    expect(smsSignatureService).toBeDefined();
  });

  describe("createSMSSignature", () => {
    it("should create a smsSignature", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const toBeCreated = mockSMSSignature(project.id, provider.id);
      const smsSignature = await smsSignatureService.create(toBeCreated);

      const { project: projectId, provider: providerId, ...rest } = toBeCreated;
      expect(smsSignature).toBeDefined();
      expect(smsSignature).toMatchObject(rest);
      expect(smsSignature.project.id).toBe(projectId);
      expect(smsSignature.provider.id).toBe(providerId);
    });
  });

  describe("updateSMSSignature", () => {
    it("should update a smsSignature", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      const updateDto = {
        name: faker.string.alphanumeric(),
      };
      const updated = await smsSignatureService.update(
        smsSignature.id,

        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.name).toBe(updateDto.name);
    });
    it("should return null when updating non-existent smsSignature", async () => {
      const updateDto = { name: faker.string.alphanumeric() };
      const updated = await smsSignatureService.update(
        faker.database.mongodbObjectId(),
        updateDto,
      );
      expect(updated).toBeNull();
    });
  });

  describe("listSMSSignature", () => {
    it("should list smsSignatures", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );

      const smsSignatures = await smsSignatureService.list({});
      expect(smsSignatures).toBeDefined();
      expect(smsSignatures).toHaveLength(3);
    });

    it("should list smsSignature include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature1 = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );

      let smsSignatures = await smsSignatureService.list({});
      expect(smsSignatures).toBeDefined();
      expect(smsSignatures).toHaveLength(3);

      await smsSignatureService.delete(smsSignature1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      smsSignatures = await smsSignatureService.list({});
      expect(smsSignatures).toHaveLength(2);

      smsSignatures = await smsSignatureService.list({ withDeleted: true });
      expect(smsSignatures).toHaveLength(3);
    });

    it("should list smsSignature only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature1 = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );

      let smsSignatures = await smsSignatureService.list({});
      expect(smsSignatures).toBeDefined();
      expect(smsSignatures).toHaveLength(3);

      await smsSignatureService.delete(smsSignature1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      smsSignatures = await smsSignatureService.list({});
      expect(smsSignatures).toHaveLength(2);

      smsSignatures = await smsSignatureService.list({ onlyDeleted: true });
      expect(smsSignatures).toHaveLength(1);
    });
  });

  describe("countSMSSignature", () => {
    it("should count smsSignatures", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );

      const count = await smsSignatureService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getSMSSignature", () => {
    it("should get a smsSignature", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const created = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      const found = await smsSignatureService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent smsSignature", async () => {
      const found = await smsSignatureService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });
  });

  describe("deleteSMSSignature", () => {
    it("should delete a smsSignature", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.delete(smsSignature.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await smsSignatureModel.findById(smsSignature.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
    it("should return null when deleting non-existent smsSignature", async () => {
      const deleted = await smsSignatureService.delete(
        faker.database.mongodbObjectId(),
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );
      expect(deleted).toBeNull();
    });
  });

  describe("restoreSMSSignature", () => {
    it("should restore a smsSignature", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await smsSignatureService.delete(smsSignature.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await smsSignatureModel.findById(smsSignature.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await smsSignatureService.restore(smsSignature.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
    it("should throw PreconditionFailedException when smsSignature is not deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      const smsSignature = await smsSignatureService.create(
        mockSMSSignature(project.id, provider.id),
      );
      await expect(
        smsSignatureService.restore(smsSignature.id),
      ).rejects.toThrow("is not deleted and cannot be restored");
    });
  });
});

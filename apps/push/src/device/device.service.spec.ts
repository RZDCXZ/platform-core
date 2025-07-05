import { faker } from "@faker-js/faker";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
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
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import {
  Recipient,
  RecipientSchema,
} from "src/recipient/entities/recipient.entity";
import { RecipientService } from "src/recipient/recipient.service";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";

import { DeviceService } from "./device.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { Device, DeviceSchema, DevicePlatform } from "./entities/device.entity";

const userId = new ObjectId().toString();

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

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockRecipient = (project: string): CreateRecipientDto => ({
  userId,
  project,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  createBy: new ObjectId().toString(),
});

const mockDevice = (
  projectKey: string,
  providerCode: string,
): CreateDeviceDto => ({
  projectKey,
  userId,
  providerKey: providerCode,
  deviceToken: faker.string.alphanumeric(),
  platform: faker.helpers.arrayElement([
    DevicePlatform.IOS,
    DevicePlatform.ANDROID,
    DevicePlatform.HARMONYOS,
  ]),
  deviceModel: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getNamespace: jest.fn(),
  getUser: jest.fn(),
}));

describe("DeviceService", () => {
  let deviceService: DeviceService;
  let projectService: ProjectService;
  let providerService: ProviderService;
  let recipientService: RecipientService;
  let mongoConnection: Connection;
  let deviceModel: Model<Device>;
  let projectModel: Model<Project>;
  let providerModel: Model<Provider>;
  let recipientModel: Model<Recipient>;
  let smsTemplateModel: Model<SMSTemplate>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-device-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceModel = mongoConnection.model<Device>(Device.name, DeviceSchema);
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    providerModel = mongoConnection.model<Provider>(
      Provider.name,
      ProviderSchema,
    );
    recipientModel = mongoConnection.model<Recipient>(
      Recipient.name,
      RecipientSchema,
    );
    smsTemplateModel = mongoConnection.model<SMSTemplate>(
      SMSTemplate.name,
      SMSTemplateSchema,
    );

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceService,
        {
          provide: getModelToken(Device.name),
          useValue: deviceModel,
        },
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
        RecipientService,
        {
          provide: getModelToken(Recipient.name),
          useValue: recipientModel,
        },
      ],
    }).compile();

    deviceService = module.get<DeviceService>(DeviceService);
    projectService = module.get<ProjectService>(ProjectService);
    providerService = module.get<ProviderService>(ProviderService);
    recipientService = module.get<RecipientService>(RecipientService);

    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
      },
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
    expect(deviceModel).toBeDefined();
    expect(deviceService).toBeDefined();
  });

  describe("createDevice", () => {
    it("should create a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const toBeCreated = mockDevice(project.key, provider.key);
      const device = await deviceService.create(toBeCreated);
      expect(device).toBeDefined();
      expect(device.project.id).toBe(project.id);
    });
  });

  describe("updateDevice", () => {
    it("should update a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        deviceToken: faker.string.alphanumeric(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.deviceToken).toBe(updateDto.deviceToken);
    });
  });

  describe("listDevice", () => {
    it("should list devices", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      const devices = await deviceService.list({});
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(3);
    });

    it("should list devices include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      let devices = await deviceService.list({});
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(3);

      await deviceService.delete(device1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      devices = await deviceService.list({});
      expect(devices).toHaveLength(2);

      devices = await deviceService.list({ withDeleted: true });
      expect(devices).toHaveLength(3);
    });

    it("should list devices only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      let devices = await deviceService.list({});
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(3);

      await deviceService.delete(device1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      devices = await deviceService.list({});
      expect(devices).toHaveLength(2);

      devices = await deviceService.list({ onlyDeleted: true });
      expect(devices).toHaveLength(1);
    });
  });

  describe("countDevice", () => {
    it("should count devices", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      const count = await deviceService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDevice", () => {
    it("should get a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const created = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const found = await deviceService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent device", async () => {
      const found = await deviceService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe("deleteDevice", () => {
    it("should delete a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.delete(device.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await deviceModel.findById(device.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreDevice", () => {
    it("should restore a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.delete(device.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await deviceModel.findById(device.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await deviceService.restore(device.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

import { faker } from "@faker-js/faker";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { NotFoundException, PreconditionFailedException } from "@nestjs/common";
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
  key: faker.string.alphanumeric(8),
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
  providerKey: string,
): CreateDeviceDto => ({
  projectKey,
  userId,
  providerKey,
  deviceToken: faker.string.alphanumeric(),
  devicePlatform: faker.helpers.arrayElement([
    DevicePlatform.IOS,
    DevicePlatform.ANDROID,
    DevicePlatform.HARMONYOS,
  ]),
  deviceModel: faker.string.alphanumeric(),
  appBundleId: faker.string.uuid(),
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
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        {
          provide: getModelToken(Provider.name),
          useValue: providerModel,
        },
        ProjectService,
        ProviderService,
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

  describe("create", () => {
    it("should create a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const toBeCreated = mockDevice(project.key, provider.key);
      const device = await deviceService.create(toBeCreated);
      expect(device).toBeDefined();
      expect(device.project.id).toBe(project.id);
      expect(device.provider.id).toBe(provider.id);
    });

    it("should throw NotFoundException when project not found", async () => {
      const toBeCreated = mockDevice("non-existent-project", "provider-key");
      await expect(deviceService.create(toBeCreated)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw NotFoundException when provider not found", async () => {
      const project = await projectService.create(mockProject("key"));
      const toBeCreated = mockDevice(project.key, "non-existent-provider");
      await expect(deviceService.create(toBeCreated)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw PreconditionFailedException when provider does not belong to project", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));
      const provider = await providerService.create(mockProvider(project2.id));
      const toBeCreated = mockDevice(project1.key, provider.key);
      await expect(deviceService.create(toBeCreated)).rejects.toThrow(
        PreconditionFailedException,
      );
    });
  });

  describe("update", () => {
    it("should update a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        deviceToken: faker.string.alphanumeric(),
        updateBy: new ObjectId().toString(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.deviceToken).toBe(updateDto.deviceToken);
      expect(updated?.updateBy).toBe(updateDto.updateBy);
    });

    it("should update device platform", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        devicePlatform: DevicePlatform.HARMONYOS,
        updateBy: new ObjectId().toString(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.devicePlatform).toBe(DevicePlatform.HARMONYOS);
    });

    it("should update device model", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        deviceModel: "iPhone 15 Pro",
        updateBy: new ObjectId().toString(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.deviceModel).toBe("iPhone 15 Pro");
    });

    it("should update device project", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));
      const provider = await providerService.create(mockProvider(project1.id));
      await recipientService.create(mockRecipient(project1.id));
      const device = await deviceService.create(
        mockDevice(project1.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        projectKey: project2.key,
        updateBy: new ObjectId().toString(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.project.id).toBe(project2.id);
    });

    it("should update device provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider1 = await providerService.create(mockProvider(project.id));
      const provider2 = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider1.key),
      );
      const updateDto: UpdateDeviceDto = {
        providerKey: provider2.key,
        updateBy: new ObjectId().toString(),
      };
      const updated = await deviceService.update(device.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.provider.id).toBe(provider2.id);
    });

    it("should throw NotFoundException when updating with non-existent project", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        projectKey: "non-existent-project",
        updateBy: new ObjectId().toString(),
      };
      await expect(deviceService.update(device.id, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw NotFoundException when updating with non-existent provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const updateDto: UpdateDeviceDto = {
        providerKey: "non-existent-provider",
        updateBy: new ObjectId().toString(),
      };
      await expect(deviceService.update(device.id, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("should throw PreconditionFailedException when updating with provider that doesn't belong to project", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));
      const provider1 = await providerService.create(mockProvider(project1.id));
      const provider2 = await providerService.create(mockProvider(project2.id));
      await recipientService.create(mockRecipient(project1.id));
      const device = await deviceService.create(
        mockDevice(project1.key, provider1.key),
      );
      const updateDto: UpdateDeviceDto = {
        projectKey: project1.key,
        providerKey: provider2.key,
        updateBy: new ObjectId().toString(),
      };
      await expect(deviceService.update(device.id, updateDto)).rejects.toThrow(
        PreconditionFailedException,
      );
    });

    it("should return null when updating non-existent device", async () => {
      const nonExistentId = new ObjectId().toString();
      const updateDto: UpdateDeviceDto = {
        deviceToken: faker.string.alphanumeric(),
        updateBy: new ObjectId().toString(),
      };
      const result = await deviceService.update(nonExistentId, updateDto);
      expect(result).toBeNull();
    });
  });

  describe("list", () => {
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

    it("should list devices with pagination", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      const devices = await deviceService.list({ _limit: 2 });
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(2);
    });

    it("should list devices with offset", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      const devices = await deviceService.list({
        _limit: 2,
        _offset: 1,
      });
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(2);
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

    it("should list devices with empty result", async () => {
      const devices = await deviceService.list({});
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(0);
    });

    it("should list devices by project", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));
      const provider1 = await providerService.create(mockProvider(project1.id));
      const provider2 = await providerService.create(mockProvider(project2.id));
      await recipientService.create(mockRecipient(project1.id));
      await recipientService.create(mockRecipient(project2.id));
      await deviceService.create(mockDevice(project1.key, provider1.key));
      await deviceService.create(mockDevice(project2.key, provider2.key));

      const devices = await deviceService.list({ projectId: project1.id });
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(1);
      expect(devices[0]?.project.id).toBe(project1.id);
    });

    it("should list devices by provider", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider1 = await providerService.create(mockProvider(project.id));
      const provider2 = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      await deviceService.create(mockDevice(project.key, provider1.key));
      await deviceService.create(mockDevice(project.key, provider2.key));

      const devices = await deviceService.list({ providerId: provider1.id });
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(1);
      expect(devices[0]?.provider.id).toBe(provider1.id);
    });

    it("should list devices by user", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const device2DTO = mockDevice(project.key, provider.key);
      device2DTO.userId = new ObjectId().toString();
      await deviceService.create(device2DTO);

      const devices = await deviceService.list({ userId: device1.userId });
      expect(devices).toBeDefined();
      expect(devices).toHaveLength(1);
      expect(devices[0]?.userId).toBe(device1.userId);
    });
  });

  describe("count", () => {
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

    it("should count devices with filters", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const device2DTO = mockDevice(project.key, provider.key);
      device2DTO.userId = new ObjectId().toString();
      await deviceService.create(device2DTO);
      const device3DTO = mockDevice(project.key, provider.key);
      device3DTO.userId = new ObjectId().toString();
      await deviceService.create(device3DTO);

      const count = await deviceService.count({ userId: device1.userId });
      expect(count).toBeDefined();
      expect(count).toBe(1);
    });

    it("should count devices with deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      let count = await deviceService.count({});
      expect(count).toBe(3);

      await deviceService.delete(device1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      count = await deviceService.count({});
      expect(count).toBe(2);

      count = await deviceService.count({ withDeleted: true });
      expect(count).toBe(3);
    });

    it("should count devices only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      await deviceService.create(mockDevice(project.key, provider.key));
      await deviceService.create(mockDevice(project.key, provider.key));

      let count = await deviceService.count({});
      expect(count).toBe(3);

      await deviceService.delete(device1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      count = await deviceService.count({ onlyDeleted: true });
      expect(count).toBe(1);
    });

    it("should count empty result", async () => {
      const count = await deviceService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(0);
    });
  });

  describe("get", () => {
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

    it("should get device with project and provider populated", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const created = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const found = await deviceService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.project).toBeDefined();
      expect(found?.provider).toBeDefined();
      expect(found?.project.id).toBe(project.id);
      expect(found?.provider.id).toBe(provider.id);
    });
  });

  describe("delete", () => {
    it("should delete a device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      await deviceService.delete(device.id, deleteDto);

      const deleted = await deviceModel.findById(device.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();
      expect(deleted?.deleteBy).toBe(deleteDto.deleteBy);
    });

    it("should return null when deleting non-existent device", async () => {
      const nonExistentId = new ObjectId().toString();
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const result = await deviceService.delete(nonExistentId, deleteDto);
      expect(result).toBeNull();
    });
  });

  describe("restore", () => {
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

    it("should throw PreconditionFailedException when restoring non-deleted device", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device = await deviceService.create(
        mockDevice(project.key, provider.key),
      );

      await expect(deviceService.restore(device.id)).rejects.toThrow(
        PreconditionFailedException,
      );
    });

    it("should throw PreconditionFailedException when restoring non-existent device", async () => {
      const nonExistentId = new ObjectId().toString();
      await expect(deviceService.restore(nonExistentId)).rejects.toThrow(
        PreconditionFailedException,
      );
    });
  });

  describe("getMostActiveDeviceByUserId", () => {
    it("should get most active device by user ID", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const device2 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );

      // Set last active time for device2 to be more recent
      await deviceModel.findByIdAndUpdate(device2.id, {
        lastActiveTime: new Date(),
      });

      const mostActiveDevice = await deviceService.getMostActiveDeviceByUserId(
        device1.userId,
      );
      expect(mostActiveDevice).toBeDefined();
      expect(mostActiveDevice?.id).toBe(device2.id);
    });

    it("should filter by project when provided", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));
      const provider1 = await providerService.create(mockProvider(project1.id));
      const provider2 = await providerService.create(mockProvider(project2.id));
      await recipientService.create(mockRecipient(project1.id));
      await recipientService.create(mockRecipient(project2.id));

      const device1 = await deviceService.create(
        mockDevice(project1.key, provider1.key),
      );
      const device2DTO = mockDevice(project2.key, provider2.key);
      device2DTO.userId = device1.userId;
      await deviceService.create(device2DTO);

      const mostActiveDevice = await deviceService.getMostActiveDeviceByUserId(
        device1.userId,
        project1.id,
      );
      expect(mostActiveDevice).toBeDefined();
      expect(mostActiveDevice?.id).toBe(device1.id);
    });

    it("should filter by provider when provided", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider1 = await providerService.create(mockProvider(project.id));
      const provider2 = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));

      const device1 = await deviceService.create(
        mockDevice(project.key, provider1.key),
      );
      const device2DTO = mockDevice(project.key, provider2.key);
      device2DTO.userId = device1.userId;
      await deviceService.create(device2DTO);

      const mostActiveDevice = await deviceService.getMostActiveDeviceByUserId(
        device1.userId,
        undefined,
        provider1.id,
      );
      expect(mostActiveDevice).toBeDefined();
      expect(mostActiveDevice?.id).toBe(device1.id);
    });

    it("should exclude deleted devices", async () => {
      const project = await projectService.create(mockProject("key"));
      const provider = await providerService.create(mockProvider(project.id));
      await recipientService.create(mockRecipient(project.id));
      const device1 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );
      const device2 = await deviceService.create(
        mockDevice(project.key, provider.key),
      );

      // Delete device1
      await deviceService.delete(device1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const mostActiveDevice = await deviceService.getMostActiveDeviceByUserId(
        device1.userId,
      );
      expect(mostActiveDevice).toBeDefined();
      expect(mostActiveDevice?.id).toBe(device2.id);
    });

    it("should return null when no devices found", async () => {
      const nonExistentUserId = new ObjectId().toString();
      const mostActiveDevice =
        await deviceService.getMostActiveDeviceByUserId(nonExistentUserId);
      expect(mostActiveDevice).toBeNull();
    });
  });
});

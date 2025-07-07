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

import { CreateRecipientDto } from "./dto/create-recipient.dto";
import { UpdateRecipientDto } from "./dto/update-recipient.dto";
import { Recipient, RecipientSchema } from "./entities/recipient.entity";
import { RecipientService } from "./recipient.service";

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

export const mockRecipient = (project: string): CreateRecipientDto => ({
  userId: new ObjectId().toString(),
  project,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  createBy: new ObjectId().toString(),
});

const phone = faker.phone.number();
const email = faker.internet.email();
const language = "zh-CN";

jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getNamespace: jest.fn(),
  getUser: jest.fn(),
}));

describe("RecipientService", () => {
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
    expect(recipientModel).toBeDefined();
    expect(recipientService).toBeDefined();
  });

  describe("createRecipient", () => {
    it("should create a recipient", async () => {
      const project = await projectService.create(mockProject("key"));
      const toBeCreated = mockRecipient(project.id);
      const recipient = await recipientService.create(toBeCreated);
      const { project: projectId, ...rest } = toBeCreated;
      expect(recipient).toBeDefined();
      expect(recipient).toMatchObject(rest);
      expect(recipient.project.id).toBe(projectId);
    });
  });

  describe("updateRecipient", () => {
    it("should update a recipient", async () => {
      const project = await projectService.create(mockProject("key"));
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

    it("should update recipient with empty phone", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      const updateDto: UpdateRecipientDto = {
        phone: "",
      };
      const updated = await recipientService.update(recipient.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.phone).toBe(undefined);
    });

    it("should update recipient without phone field", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );
      const updateDto: UpdateRecipientDto = {
        email: faker.internet.email(),
      };
      const updated = await recipientService.update(recipient.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.email).toBe(updateDto.email);
    });

    it("should return null for non-existent recipient", async () => {
      const updateDto: UpdateRecipientDto = {
        phone: faker.phone.number(),
      };
      const updated = await recipientService.update(
        new ObjectId().toString(),
        updateDto,
      );

      expect(updated).toBeNull();
    });
  });

  describe("listRecipient", () => {
    it("should list recipient", async () => {
      const project = await projectService.create(mockProject("key"));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      const recipients = await recipientService.list({});
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(3);
    });

    it("should list recipient include deleted", async () => {
      const project = await projectService.create(mockProject("key"));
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

    it("should list recipient only deleted", async () => {
      const project = await projectService.create(mockProject("key"));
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

    it("should handle empty query", async () => {
      const recipients = await recipientService.list({});
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(0);
    });

    it("should handle pagination", async () => {
      const project = await projectService.create(mockProject("key"));
      for (let i = 0; i < 10; i++) {
        await recipientService.create(mockRecipient(project.id));
      }

      const recipients = await recipientService.list({
        _limit: 5,
        _offset: 2,
      });
      expect(recipients).toBeDefined();
      expect(recipients).toHaveLength(5);
    });
  });

  describe("countRecipient", () => {
    it("should count recipient", async () => {
      const project = await projectService.create(mockProject("key"));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      const count = await recipientService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count with filters", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient1 = await recipientService.create(
        mockRecipient(project.id),
      );
      await recipientService.create(mockRecipient(project.id));
      await recipientService.create(mockRecipient(project.id));

      await recipientService.delete(recipient1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const count = await recipientService.count({});
      expect(count).toBe(2);

      const countWithDeleted = await recipientService.count({
        withDeleted: true,
      });
      expect(countWithDeleted).toBe(3);

      const countOnlyDeleted = await recipientService.count({
        onlyDeleted: true,
      });
      expect(countOnlyDeleted).toBe(1);
    });
  });

  describe("getRecipient", () => {
    it("should get a recipient", async () => {
      const project = await projectService.create(mockProject("key"));
      const created = await recipientService.create(mockRecipient(project.id));
      const found = await recipientService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent recipient", async () => {
      const found = await recipientService.get(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });

    it("should get recipient by property:value format", async () => {
      const project = await projectService.create(mockProject("key"));
      const created = await recipientService.create(mockRecipient(project.id));
      const found = await recipientService.get(`email:${created.email}`);

      expect(found).toBeDefined();
      expect(found?.email).toBe(created.email);
    });

    it("should return null for invalid search criteria", async () => {
      const found = await recipientService.get("invalid-format");
      expect(found).toBeNull();
    });

    it("should return null for malformed prop:value format", async () => {
      const found = await recipientService.get("malformed:prop:value");
      expect(found).toBeNull();
    });

    it("should return null for empty search criteria", async () => {
      const found = await recipientService.get("");
      expect(found).toBeNull();
    });

    it("should return null for non-existent property:value", async () => {
      const found = await recipientService.get("email:nonexistent@test.com");
      expect(found).toBeNull();
    });
  });

  describe("deleteRecipient", () => {
    it("should delete a recipient", async () => {
      const project = await projectService.create(mockProject("key"));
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

    it("should return null for non-existent recipient", async () => {
      const result = await recipientService.delete(new ObjectId().toString(), {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      expect(result).toBeNull();
    });
  });

  describe("restoreRecipient", () => {
    it("should restore a recipient", async () => {
      const project = await projectService.create(mockProject("key"));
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

    it("should throw PreconditionFailedException when recipient is not deleted", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );

      await expect(recipientService.restore(recipient.id)).rejects.toThrow();
    });

    it("should throw PreconditionFailedException when recipient is not found", async () => {
      await expect(
        recipientService.restore(new ObjectId().toString()),
      ).rejects.toThrow();
    });

    it("should throw PreconditionFailedException when recipient has no deleteBy", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );

      // Manually set deleteAt but not deleteBy
      await recipientModel.findByIdAndUpdate(recipient.id, {
        deleteAt: new Date(),
      });

      await expect(recipientService.restore(recipient.id)).rejects.toThrow();
    });

    it("should throw PreconditionFailedException when recipient has no deleteAt", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient = await recipientService.create(
        mockRecipient(project.id),
      );

      // Manually set deleteBy but not deleteAt
      await recipientModel.findByIdAndUpdate(recipient.id, {
        deleteBy: new ObjectId().toString(),
      });

      await expect(recipientService.restore(recipient.id)).rejects.toThrow();
    });
  });

  describe("getAllByProjectId", () => {
    it("should get all recipients by project id", async () => {
      const project1 = await projectService.create(mockProject("key1"));
      const project2 = await projectService.create(mockProject("key2"));

      // Create recipients for project1
      await recipientService.create(mockRecipient(project1.id));
      await recipientService.create(mockRecipient(project1.id));

      // Create recipient for project2
      await recipientService.create(mockRecipient(project2.id));

      const recipients = await recipientService.getAllByProjectId(project1.id);
      expect(recipients).toHaveLength(2);
      recipients.forEach((recipient) => {
        expect(recipient.project.id).toBe(project1.id);
      });
    });

    it("should not return deleted recipients", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient1 = await recipientService.create(
        mockRecipient(project.id),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project.id),
      );

      // Delete one recipient
      await recipientService.delete(recipient1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const recipients = await recipientService.getAllByProjectId(project.id);
      expect(recipients).toHaveLength(1);
      expect(recipients[0]?.id).toBe(recipient2.id);
    });

    it("should return empty array for non-existent project", async () => {
      const recipients = await recipientService.getAllByProjectId(
        new ObjectId().toString(),
      );
      expect(recipients).toHaveLength(0);
    });
  });

  describe("getByIds", () => {
    it("should get recipients by ids", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient1 = await recipientService.create(
        mockRecipient(project.id),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project.id),
      );
      const recipient3 = await recipientService.create(
        mockRecipient(project.id),
      );

      const recipients = await recipientService.getByIds([
        recipient1.id,
        recipient3.id,
      ]);
      expect(recipients).toHaveLength(2);
      expect(recipients.map((r) => r.id)).toContain(recipient1.id);
      expect(recipients.map((r) => r.id)).toContain(recipient3.id);
      expect(recipients.map((r) => r.id)).not.toContain(recipient2.id);
    });

    it("should not return deleted recipients", async () => {
      const project = await projectService.create(mockProject("key"));
      const recipient1 = await recipientService.create(
        mockRecipient(project.id),
      );
      const recipient2 = await recipientService.create(
        mockRecipient(project.id),
      );

      // Delete one recipient
      await recipientService.delete(recipient1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const recipients = await recipientService.getByIds([
        recipient1.id,
        recipient2.id,
      ]);
      expect(recipients).toHaveLength(1);
      expect(recipients[0]?.id).toBe(recipient2.id);
    });

    it("should return empty array for non-existent ids", async () => {
      const recipients = await recipientService.getByIds([
        new ObjectId().toString(),
        new ObjectId().toString(),
      ]);
      expect(recipients).toHaveLength(0);
    });

    it("should return empty array for empty ids array", async () => {
      const recipients = await recipientService.getByIds([]);
      expect(recipients).toHaveLength(0);
    });
  });
});

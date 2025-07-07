import { faker } from "@faker-js/faker";
import { PreconditionFailedException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateProjectDto } from "./dto/create-project.dto";
import {
  Project,
  ProjectSchema,
  ProjectStatus,
} from "./entities/project.entity";
import { ProjectService } from "./project.service";

const mockProject = (key: string): CreateProjectDto => ({
  key,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

describe("ProjectService", () => {
  let projectService: ProjectService;
  let mongoConnection: Connection;
  let projectModel: Model<Project>;

  const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-push-project-test`;

  // 测试前的准备工作
  beforeAll(async () => {
    // 连接测试数据库
    mongoConnection = (await connect(mongoUrl)).connection;
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);

    // 创建测试模块
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
      ],
    }).compile();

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
    expect(projectModel).toBeDefined();
    expect(projectService).toBeDefined();
  });

  describe("createProject", () => {
    it("should create a project", async () => {
      const toBeCreated = mockProject("project1");
      const project = await projectService.create(toBeCreated);

      expect(project).toBeDefined();
      expect(project).toMatchObject(toBeCreated);
    });
  });

  describe("updateProject", () => {
    it("should update a project by id", async () => {
      const project = await projectService.create(mockProject("project1"));
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        project.id,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
    });

    it("should update a project by projectKey", async () => {
      const project = await projectService.create(mockProject("project1"));
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        `key:${project.key}`,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
    });

    it("should return null for invalid search criteria", async () => {
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        "invalid-criteria",
        updateDto,
      );

      expect(updated).toBeNull();
    });

    it("should return null for non-existent project id", async () => {
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        new ObjectId().toString(),
        updateDto,
      );

      expect(updated).toBeNull();
    });

    it("should return null for non-existent project key", async () => {
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        "key:nonexistent",
        updateDto,
      );

      expect(updated).toBeNull();
    });

    it("should return null for malformed prop:value format", async () => {
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.updateByIdOrProjectKey(
        "malformed:prop:value",
        updateDto,
      );

      expect(updated).toBeNull();
    });
  });

  describe("listProject", () => {
    it("should list project", async () => {
      await projectService.create(mockProject("project1"));
      await projectService.create(mockProject("project2"));
      await projectService.create(mockProject("project3"));

      const projects = await projectService.list({});
      expect(projects).toBeDefined();
      expect(projects).toHaveLength(3);
    });

    it("should list project include deleted", async () => {
      const project1 = await projectService.create(mockProject("project1"));
      await projectService.create(mockProject("project2"));
      await projectService.create(mockProject("project3"));

      let projects = await projectService.list({});
      expect(projects).toBeDefined();
      expect(projects).toHaveLength(3);

      await projectService.deleteByIdOrProjectKey(project1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      projects = await projectService.list({});
      expect(projects).toHaveLength(2);

      projects = await projectService.list({ withDeleted: true });
      expect(projects).toHaveLength(3);
    });

    it("should list project only deleted", async () => {
      const project1 = await projectService.create(mockProject("project1"));
      await projectService.create(mockProject("project2"));
      await projectService.create(mockProject("project3"));

      let projects = await projectService.list({});
      expect(projects).toBeDefined();
      expect(projects).toHaveLength(3);

      await projectService.deleteByIdOrProjectKey(project1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      projects = await projectService.list({});
      expect(projects).toHaveLength(2);

      projects = await projectService.list({ onlyDeleted: true });
      expect(projects).toHaveLength(1);
    });

    it("should handle empty query", async () => {
      const projects = await projectService.list({});
      expect(projects).toBeDefined();
      expect(projects).toHaveLength(0);
    });

    it("should handle pagination", async () => {
      for (let i = 0; i < 10; i++) {
        await projectService.create(mockProject(`project${i}`));
      }

      const projects = await projectService.list({
        _limit: 5,
        _offset: 2,
      });
      expect(projects).toBeDefined();
      expect(projects).toHaveLength(5);
    });
  });

  describe("countProject", () => {
    it("should count project", async () => {
      await projectService.create(mockProject("project1"));
      await projectService.create(mockProject("project2"));
      await projectService.create(mockProject("project3"));

      const count = await projectService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count with filters", async () => {
      const project1 = await projectService.create(mockProject("project1"));
      await projectService.create(mockProject("project2"));
      await projectService.create(mockProject("project3"));

      await projectService.deleteByIdOrProjectKey(project1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const count = await projectService.count({});
      expect(count).toBe(2);

      const countWithDeleted = await projectService.count({
        withDeleted: true,
      });
      expect(countWithDeleted).toBe(3);

      const countOnlyDeleted = await projectService.count({
        onlyDeleted: true,
      });
      expect(countOnlyDeleted).toBe(1);
    });
  });

  describe("getProject", () => {
    it("should get a project by id", async () => {
      const created = await projectService.create(mockProject("project1"));
      const found = await projectService.getByIdOrProjectKey(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should get a project by projectKey", async () => {
      const project = await projectService.create(mockProject("project1"));
      const found = await projectService.getByIdOrProjectKey(
        `key:${project.key}`,
      );

      expect(found).toBeDefined();
      expect(found?.key).toBe("project1");
    });

    it("should return null for non-existent project", async () => {
      const found = await projectService.getByIdOrProjectKey(
        faker.database.mongodbObjectId(),
      );
      expect(found).toBeNull();
    });

    it("should return null for invalid search criteria", async () => {
      const found = await projectService.getByIdOrProjectKey("invalid-format");
      expect(found).toBeNull();
    });

    it("should return null for malformed prop:value format", async () => {
      const found = await projectService.getByIdOrProjectKey(
        "malformed:prop:value",
      );
      expect(found).toBeNull();
    });

    it("should return null for empty search criteria", async () => {
      const found = await projectService.getByIdOrProjectKey("");
      expect(found).toBeNull();
    });

    it("should return null for non-existent project key", async () => {
      const found = await projectService.getByIdOrProjectKey("key:nonexistent");
      expect(found).toBeNull();
    });

    it("should handle different prop types in prop:value format", async () => {
      const project = await projectService.create(mockProject("project1"));
      const found = await projectService.getByIdOrProjectKey(
        `name:${project.name}`,
      );

      expect(found).toBeDefined();
      expect(found?.name).toBe(project.name);
    });
  });

  describe("deleteProject", () => {
    it("should delete a project by id", async () => {
      const project = await projectService.create(mockProject("project1"));
      const deleted = await projectService.deleteByIdOrProjectKey(project.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      expect(deleted).toBeDefined();

      const found = await projectModel.findById(project.id);
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeDefined();
    });

    it("should delete a project by projectKey", async () => {
      const project = await projectService.create(mockProject("project1"));
      const deleted = await projectService.deleteByIdOrProjectKey(
        `key:${project.key}`,
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeDefined();

      const found = await projectModel.findOne({
        key: project.key,
      });
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeDefined();
    });

    it("should return null for invalid search criteria", async () => {
      const deleted = await projectService.deleteByIdOrProjectKey(
        "invalid-format",
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeNull();
    });

    it("should return null for non-existent project id", async () => {
      const deleted = await projectService.deleteByIdOrProjectKey(
        new ObjectId().toString(),
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeNull();
    });

    it("should return null for non-existent project key", async () => {
      const deleted = await projectService.deleteByIdOrProjectKey(
        "key:nonexistent",
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeNull();
    });

    it("should return null for malformed prop:value format", async () => {
      const deleted = await projectService.deleteByIdOrProjectKey(
        "malformed:prop:value",
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeNull();
    });
  });

  describe("restoreProject", () => {
    it("should restore a project by id", async () => {
      const project = await projectService.create(mockProject("project1"));
      await projectService.deleteByIdOrProjectKey(project.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      const restored = await projectService.restoreByIdOrProjectKey(project.id);

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should restore a project by projectKey", async () => {
      const project = await projectService.create(mockProject("project1"));

      await projectService.deleteByIdOrProjectKey(`key:${project.key}`, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });
      const restored =
        await projectService.restoreByIdOrProjectKey("key:project1");

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should throw PreconditionFailedException when project is not deleted", async () => {
      const project = await projectService.create(mockProject("project1"));
      await expect(
        projectService.restoreByIdOrProjectKey(project.id),
      ).rejects.toThrow(PreconditionFailedException);
    });

    it("should return null when project is not found", async () => {
      const result = await projectService.restoreByIdOrProjectKey(
        new ObjectId().toString(),
      );
      expect(result).toBeNull();
    });

    it("should throw PreconditionFailedException when project has no deleteBy", async () => {
      const project = await projectService.create(mockProject("project1"));

      // Manually set deleteAt but not deleteBy
      await projectModel.findByIdAndUpdate(project.id, {
        deleteAt: new Date(),
      });

      await expect(
        projectService.restoreByIdOrProjectKey(project.id),
      ).rejects.toThrow(PreconditionFailedException);
    });

    it("should throw PreconditionFailedException when project has no deleteAt", async () => {
      const project = await projectService.create(mockProject("project1"));

      // Manually set deleteBy but not deleteAt
      await projectModel.findByIdAndUpdate(project.id, {
        deleteBy: new ObjectId().toString(),
      });

      await expect(
        projectService.restoreByIdOrProjectKey(project.id),
      ).rejects.toThrow(PreconditionFailedException);
    });

    it("should return null for invalid search criteria", async () => {
      const restored =
        await projectService.restoreByIdOrProjectKey("invalid-format");

      expect(restored).toBeNull();
    });

    it("should return null for non-existent project key", async () => {
      const restored =
        await projectService.restoreByIdOrProjectKey("key:nonexistent");

      expect(restored).toBeNull();
    });

    it("should return null for malformed prop:value format", async () => {
      const restored = await projectService.restoreByIdOrProjectKey(
        "malformed:prop:value",
      );

      expect(restored).toBeNull();
    });

    it("should handle different prop types in prop:value format for restore", async () => {
      const project = await projectService.create(mockProject("project1"));

      // Delete the project first
      await projectService.deleteByIdOrProjectKey(project.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      // Restore using name prop
      const restored = await projectService.restoreByIdOrProjectKey(
        `name:${project.name}`,
      );

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

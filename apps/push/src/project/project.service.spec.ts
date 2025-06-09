import { faker } from "@faker-js/faker";
import { NotFoundException, PreconditionFailedException } from "@nestjs/common";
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

const mockProject = (projectKey: string): CreateProjectDto => ({
  projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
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
        `projectKey:${project.projectKey}`,
        updateDto,
      );

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
    });

    it("should throw NotFoundException when project not found", async () => {
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };

      await expect(
        projectService.updateByIdOrProjectKey("nonexistent:key", updateDto),
      ).rejects.toThrow(NotFoundException);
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
        `projectKey:${project.projectKey}`,
      );

      expect(found).toBeDefined();
      expect(found?.projectKey).toBe("project1");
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
        `projectKey:${project.projectKey}`,
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      expect(deleted).toBeDefined();

      const found = await projectModel.findOne({
        projectKey: project.projectKey,
      });
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeDefined();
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

      await projectService.deleteByIdOrProjectKey(
        `projectKey:${project.projectKey}`,
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );
      const restored = await projectService.restoreByIdOrProjectKey(
        "projectKey:project1",
      );

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should throw NotFoundException when project not found", async () => {
      await expect(
        projectService.restoreByIdOrProjectKey("nonexistent:key"),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw PreconditionFailedException when project is not deleted", async () => {
      const project = await projectService.create(mockProject("project1"));
      await expect(
        projectService.restoreByIdOrProjectKey(project.id),
      ).rejects.toThrow(PreconditionFailedException);
    });
  });
});

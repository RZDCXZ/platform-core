import { faker } from "@faker-js/faker";
import { getPartner } from "@haivivi/portal-sdk-ts-fetch";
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
  partner: "haivivi.cn",
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

jest.mock("@haivivi/portal-sdk-ts-fetch", () => ({
  getPartner: jest.fn(),
}));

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
    it("should update a project", async () => {
      const project = await projectService.create(mockProject("project1"));
      const updateDto = {
        status: ProjectStatus.DISABLED,
        updateBy: new ObjectId().toString(),
      };
      const updated = await projectService.update(project.id, updateDto);

      expect(updated).toBeDefined();
      expect(updated?.status).toBe(updateDto.status);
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

      await projectService.delete(project1.id, {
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

      await projectService.delete(project1.id, {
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
    it("should get a project", async () => {
      const created = await projectService.create(mockProject("project1"));
      const found = await projectService.get(created.id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(created.id);
    });

    it("should return null for non-existent project", async () => {
      const found = await projectService.get(faker.database.mongodbObjectId());
      expect(found).toBeNull();
    });
  });

  describe("deleteProject", () => {
    it("should delete a project", async () => {
      const project = await projectService.create(mockProject("project1"));
      await projectService.delete(project.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await projectModel.findById(project.id);
      expect(deleted?.deleteAt).toBeDefined();
    });
  });

  describe("restoreProject", () => {
    it("should restore a project", async () => {
      const project = await projectService.create(mockProject("project1"));
      await projectService.delete(project.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const deleted = await projectModel.findById(project.id);
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBeDefined();

      const restored = await projectService.restore(project.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "dayjs";
import { connect, Connection, Model, Query, Types } from "mongoose";
import { createClient, RedisClientType } from "redis";

import { settings } from "src/config";
import { Counter, CounterSchema, CounterService } from "src/counter";
import { Gear, GearSchema, GearService } from "src/gear";

import { CreateProjectDto } from "./dto/create-project.dto";
import { Project, ProjectSchema } from "./entities/project.entity";
import { ProjectService } from "./project.service";

const { host } = settings.redis;
const mockProject: CreateProjectDto = {
  name: "mock",
  key: "mock",
  desc: "123456",
};

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-aiot-project-server-test`;

describe("ProjectService", () => {
  let mongoConnection: Connection;
  let service: ProjectService;
  let projectModel: Model<Project>;
  let counterModel: Model<Counter>;
  let gearModel: Model<Gear>;
  let redisClient: RedisClientType;
  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    projectModel = mongoConnection.model<Project>(Project.name, ProjectSchema);
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);
    gearModel = mongoConnection.model<Gear>(Gear.name, GearSchema);
    redisClient = createClient({
      database: 1,
      url: `redis://${host}`,
    });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: getModelToken(Project.name),
          useValue: projectModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
        GearService,
        {
          provide: getModelToken(Gear.name),
          useValue: gearModel,
        },
        {
          provide: "REDIS_CLIENT",
          useValue: redisClient,
        },
      ],
    }).compile();

    service = module.get<ProjectService>(ProjectService);
    await projectModel.syncIndexes();
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createProject", () => {
    it("should create a project", async () => {
      const owner = new Types.ObjectId().toString();
      const project = await service.create(owner, mockProject);

      expect(project).toBeDefined();
      expect(project).toMatchObject({
        ...mockProject,
        owner,
      });

      await service.create(owner, { key: "test-counter1" });
      const counterProject = await service.create(owner, {
        key: "test-counter2",
      });
      expect(counterProject).toBeDefined();
      expect(counterProject.name).toBe("项目2");
    });
  });

  describe("countProject", () => {
    it("should count projects", async () => {
      const owner = new Types.ObjectId().toString();
      await service.create(owner, mockProject);

      const count = await service.count({});
      expect(count).toBe(1);
    });

    it("should count projects by relatedUserId", async () => {
      const owner1 = new Types.ObjectId().toString();
      const owner2 = new Types.ObjectId().toString();
      const collaborator = new Types.ObjectId().toString();

      // owner1 创建项目1
      await service.create(owner1, {
        ...mockProject,
        key: "project1",
      });

      // owner2 创建项目2，collaborator 作为协作者
      await service.create(owner2, {
        ...mockProject,
        key: "project2",
        collaborators: [collaborator],
      });

      // owner2 创建项目3
      await service.create(owner2, {
        ...mockProject,
        key: "project3",
      });

      // 测试 owner1 的项目数量
      let count = await service.count({ relatedUserId: owner1 });
      expect(count).toBe(1);

      // 测试 owner2 的项目数量
      count = await service.count({ relatedUserId: owner2 });
      expect(count).toBe(2);

      // 测试 collaborator 的项目数量
      count = await service.count({ relatedUserId: collaborator });
      expect(count).toBe(1);

      // 测试不带 relatedUserId 的情况
      count = await service.count({});
      expect(count).toBe(3);
    });
  });

  describe("listProjects", () => {
    it("should list projects", async () => {
      const owner1 = new Types.ObjectId().toString();
      const owner2 = new Types.ObjectId().toString();
      await service.create(owner1, mockProject);
      await service.create(owner2, {
        ...mockProject,
        key: "mock2",
        collaborators: [owner1],
      });

      let projects = await service.list({});
      expect(projects).toHaveLength(2);

      // list with updateAt filter
      projects = await service.list({
        updateAt_gte: dayjs().subtract(2, "hour").toDate(),
        updateAt_lte: dayjs().subtract(1, "hour").toDate(),
      });
      expect(projects).toHaveLength(0);

      projects = await service.list({
        updateAt_gte: dayjs().subtract(1, "hour").toDate(),
        updateAt_lte: dayjs().add(1, "hour").toDate(),
      });
      expect(projects).toHaveLength(2);
    });

    it("should filter projects by relatedUserId", async () => {
      const owner1 = new Types.ObjectId().toString();
      const owner2 = new Types.ObjectId().toString();
      const collaborator = new Types.ObjectId().toString();

      // owner1 创建项目1
      await service.create(owner1, {
        ...mockProject,
        key: "project1",
      });

      // owner2 创建项目2，collaborator 作为协作者
      await service.create(owner2, {
        ...mockProject,
        key: "project2",
        collaborators: [collaborator],
      });

      // owner2 创建项目3
      await service.create(owner2, {
        ...mockProject,
        key: "project3",
      });

      // 测试 owner1 只能看到自己的项目
      let projects = await service.list({ relatedUserId: owner1 });
      expect(projects).toHaveLength(1);
      expect(projects[0].key).toBe("project1");

      // 测试 owner2 能看到自己的两个项目
      projects = await service.list({ relatedUserId: owner2 });
      expect(projects).toHaveLength(2);
      expect(projects.map((p) => p.key).sort()).toEqual([
        "project2",
        "project3",
      ]);

      // 测试 collaborator 能看到作为协作者的项目
      projects = await service.list({ relatedUserId: collaborator });
      expect(projects).toHaveLength(1);
      expect(projects[0].key).toBe("project2");
    });
  });

  describe("getProject", () => {
    it("should get a project", async () => {
      const owner = new Types.ObjectId().toString();
      const project = await service.create(owner, mockProject);
      const found = await service.get(project.id);

      expect(found).toBeDefined();
      expect(found).toMatchObject({
        ...mockProject,
        owner,
      });
    });
  });

  describe("getProjectByKeyOrId", () => {
    it("should get a project", async () => {
      const owner = new Types.ObjectId().toString();
      const project = await service.create(owner, mockProject);
      const foundById = await service.get(project.id);

      expect(foundById).toBeDefined();
      expect(foundById).toMatchObject({
        ...mockProject,
        owner,
      });

      const foundByKey = await service.get(project.key);

      expect(foundByKey).toBeDefined();
      expect(foundByKey).toMatchObject({
        ...mockProject,
        owner,
      });
    });
  });

  describe("updateProject", () => {
    it("should update a project", async () => {
      const owner = new Types.ObjectId().toString();
      const project = await service.create(owner, mockProject);
      const updateDoc = { name: "updated name" };
      const updated = await service.update(project.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("upsertProject", () => {
    it("should upsert a project", async () => {
      const owner = new Types.ObjectId().toString();
      const key = "test-upsert";
      const project = await service.upsert(owner, {
        key,
        desc: "11",
      });

      expect(project).toBeDefined();
      expect(project).toMatchObject({
        key,
        desc: "11",
      });

      const project1 = await service.upsert(owner, {
        key,
        desc: "22",
      });
      expect(project1.id).toBe(project.id);
      expect(project1.desc).toBe("22");
    });
  });

  describe("deleteProject", () => {
    it("should delete a project", async () => {
      const owner = new Types.ObjectId().toString();
      const project = await service.create(owner, mockProject);
      await service.delete(project.id);
      const found = await service.get(project.id);
      expect(found).toEqual(null);
    });
  });

  describe("generateShortId", () => {
    it("should generate a unique shortId", async () => {
      jest
        .spyOn(projectModel, "findOne")
        .mockReturnThis()
        .mockReturnValue({
          exec: jest.fn().mockResolvedValueOnce({}),
        } as unknown as Query<Project, any>);

      const length = 6;

      const shortId = await service.generateShortId.call(
        { projectModel },
        length,
      );

      expect(shortId).toHaveLength(length);
    });

    it("should throw an error if unable to generate a unique shortId", async () => {
      jest
        .spyOn(projectModel, "findOne")
        .mockReturnThis()
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ key: "1" }),
        } as unknown as Query<Project, any>);

      const length = 6;

      await expect(
        service.generateShortId.call({ projectModel }, length),
      ).rejects.toThrowError();
    });
  });
});

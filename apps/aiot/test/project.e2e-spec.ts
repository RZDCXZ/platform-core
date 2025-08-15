import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AgentService } from "src/agent";
import { AuthModule, JwtPayload } from "src/auth";
import { CreateGearDto, GearService } from "src/gear";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto, ProjectModule, ProjectService } from "src/project";
import { RedisModule } from "src/redis";

import { settings } from "../src/config/settings";
const mockProject = (key = "key"): CreateProjectDto => ({
  name: faker.lorem.words(),
  key,
});

const mockGear = (index?: string): CreateGearDto => ({
  eid: `eid${index}`,
  sn: `sn${index}`,
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Project crud (e2e)", () => {
  let app: INestApplication;
  let projectService: ProjectService;
  let gearService: GearService;
  let agentService: AgentService;
  let jwtService: JwtService;
  let token: string;
  let owner: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/aiot-project-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        ProjectModule,
        RedisModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());
    await app.init();

    projectService = moduleFixture.get<ProjectService>(ProjectService);
    gearService = moduleFixture.get<GearService>(GearService);
    agentService = moduleFixture.get<AgentService>(AgentService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    owner = new Types.ObjectId().toString();
    token = jwtService.sign(defaultJwtpayload, {
      expiresIn: "10s",
      subject: owner,
    });
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("Create project", async () => {
    const createDto = mockProject();
    const resp = await request(app.getHttpServer())
      .post("/projects")
      .send(createDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    expect(resp.body).toMatchObject(createDto);
  });

  it("List projects", async () => {
    const owner2 = new Types.ObjectId().toString();
    await projectService.create(owner, mockProject("mock1"));
    await projectService.create(owner2, {
      ...mockProject("mock2"),
      collaborators: [owner],
    });
    await projectService.create(owner2, mockProject("mock3"));
    const resp = await request(app.getHttpServer())
      .get("/projects")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toHaveLength(3);
  });

  it("Get project(Guard)", async () => {
    const collaborator = new Types.ObjectId().toString();
    const project = await projectService.create(owner, {
      ...mockProject(),
      collaborators: [collaborator],
    });

    // 正常获取
    const resp = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(resp.body.id).toEqual(project.id);

    const resp1 = await request(app.getHttpServer())
      .get(`/projects/${project.key}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(resp1.body.id).toEqual(project.id);

    const collaboratorToken = jwtService.sign(defaultJwtpayload, {
      expiresIn: "10s",
      subject: collaborator,
    });

    // 协作者获取
    const collaboratorResp = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}`)
      .set("Authorization", `Bearer ${collaboratorToken}`)
      .expect(200);

    expect(collaboratorResp.body.id).toEqual(project.id);

    const superUser = new Types.ObjectId().toString();
    const superToken = jwtService.sign(
      {
        ...defaultJwtpayload,
        super: true,
      },
      {
        expiresIn: "10s",
        subject: superUser,
      },
    );

    // super角色获取
    const superResp = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);

    expect(superResp.body.id).toEqual(project.id);
  });

  it("Update project", async () => {
    const project = await projectService.create(owner, mockProject());

    const updateDoc = { name: "updated name" };

    const resp = await request(app.getHttpServer())
      .patch(`/projects/key:${project.key}`)
      .send(updateDoc)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toMatchObject(updateDoc);
  });

  it("Upsert project", async () => {
    const key = "upsert-key";
    const upsertDto = {
      desc: "11",
      key,
    };
    const resp = await request(app.getHttpServer())
      .put("/projects")
      .send(upsertDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toMatchObject(upsertDto);

    const upsertDoc = {
      name: "11",
      desc: "22",
      key,
    };

    const resp1 = await request(app.getHttpServer())
      .put("/projects")
      .send(upsertDoc)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp1.body).toMatchObject(upsertDoc);
    expect(resp1.body.id).toBe(resp.body.id);
  });

  it("Delete project", async () => {
    const project = await projectService.create(owner, mockProject());

    await request(app.getHttpServer())
      .delete(`/projects/key:${project.key}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    expect(await projectService.get(project.id)).toBeNull();
  });

  it("Create gear with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const createDto = mockGear();
    const resp = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/gears`)
      .send(createDto)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    expect(resp.body).toMatchObject(createDto);

    await request(app.getHttpServer())
      .delete(`/projects/key:${project.key}/gears/${resp.body.id}`)
      .set("Authorization", `Bearer ${token}`);
  });

  it("List gears with project", async () => {
    const owner2 = new Types.ObjectId().toString();
    const project1 = await projectService.create(owner, mockProject("mock1"));
    const project2 = await projectService.create(owner2, mockProject("mock2"));
    await gearService.create(project1.id, owner, mockGear());
    await gearService.create(project2.id, owner2, mockGear());
    const resp = await request(app.getHttpServer())
      .get(`/projects/key:${project1.key}/gears`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toHaveLength(1);
  });

  it("Update gear with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gear = await gearService.create(project.id, owner, mockGear());
    const updateDoc = { eid: "eid2" };
    const resp = await request(app.getHttpServer())
      .patch(`/projects/key:${project.key}/gears/${gear.id}`)
      .send(updateDoc)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toMatchObject(updateDoc);

    await request(app.getHttpServer())
      .delete(`/projects/key:${project.key}/gears/${gear.id}`)
      .set("Authorization", `Bearer ${token}`);
  });

  it("Delete gear with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gear = await gearService.create(project.id, owner, mockGear());

    await request(app.getHttpServer())
      .delete(`/projects/key:${project.key}/gears/${gear.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    expect(await gearService.get(gear.id)).toBeNull();
  });

  it("Register agent with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gearId = new Types.ObjectId().toString();

    const resp = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/agents/@register`)
      .send({
        gearId,
        data: "mockData",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    expect(resp.body?.projectId).toBe(project.id);
    expect(resp.body?.gearId).toBe(gearId);
    expect(resp.body?.data).toBe("mockData");

    const resp1 = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/agents/@register`)
      .send({
        gearId,
        data: "mockData1",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    expect(resp1.body?.id).toBe(resp.body?.id);
    expect(resp1.body?.data).toBe("mockData1");
  });

  it("List agents with project", async () => {
    const owner2 = new Types.ObjectId().toString();
    const project1 = await projectService.create(owner, mockProject("mock1"));
    const project2 = await projectService.create(owner2, mockProject("mock2"));
    const gearId1 = new Types.ObjectId().toString();
    const gearId2 = new Types.ObjectId().toString();
    await agentService.create(project1.id, owner, { gearId: gearId1 });
    await agentService.create(project2.id, owner, { gearId: gearId2 });
    const resp = await request(app.getHttpServer())
      .get(`/projects/key:${project1.key}/agents`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toHaveLength(1);
  });

  it("Get agent with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gearId = new Types.ObjectId().toString();
    const agent = await agentService.create(project.id, owner, {
      gearId: gearId,
    });

    // 正常获取
    const resp = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}/agents/${agent.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body.id).toEqual(agent.id);
  });

  it("Update agent with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gearId = new Types.ObjectId().toString();
    const agent = await agentService.create(project.id, owner, {
      gearId: gearId,
    });

    const updateDoc = { data: "data" };
    const resp = await request(app.getHttpServer())
      .patch(`/projects/key:${project.key}/agents/${agent.id}`)
      .send(updateDoc)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toMatchObject(updateDoc);
  });

  it("Get agent state with project", async () => {
    const project = await projectService.create(owner, mockProject());
    const gearId = new Types.ObjectId().toString();
    const agent = await agentService.create(project.id, owner, {
      gearId: gearId,
    });

    const resp = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}/agents/${agent.id}/state`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp.body).toEqual({});

    const beatAt = dayjs().add(10, "minutes").valueOf();
    await agentService.saveAgentState(agent.id, { beatAt });

    const resp1 = await request(app.getHttpServer())
      .get(`/projects/key:${project.key}/agents/${agent.id}/state`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    expect(resp1.body).toMatchObject({ beatAt });
  });
});

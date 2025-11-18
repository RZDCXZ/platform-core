import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { ObjectId } from "mongodb";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { JwtPayload } from "src/auth";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import { UpdateProjectDto } from "src/project/dto/update-project.dto";
import { Project, ProjectStatus } from "src/project/entities/project.entity";

import { AppModule } from "../src/app.module";
import { settings } from "../src/config/settings";

function uniqueKey(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const mockProject = (projectKey: string): CreateProjectDto => ({
  key: projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
});

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Project (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-project-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());
    app.useGlobalInterceptors(new ByWhoInterceptor());
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);

    superUser = new Types.ObjectId().toString();
    token = jwtService.sign(
      {
        ...defaultJwtPayload,
        super: true,
      },
      {
        expiresIn: "60s",
        subject: superUser,
      },
    );
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db!.dropDatabase();
    await app.close();
  });

  describe("POST /project", () => {
    it("should create a project", async () => {
      const projectData = mockProject(uniqueKey("test-project"));

      const response = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        key: projectData.key,
        name: projectData.name,
        icon: projectData.icon,
        description: projectData.description,
        bundleId: projectData.bundleId,
        status: projectData.status,
        createBy: superUser,
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.createAt).toBeDefined();
    });

    it("should return validation errors for invalid data", async () => {
      const invalidData = {
        name: faker.string.alphanumeric(),
      };

      await request(app.getHttpServer())
        .post("/projects")
        .send(invalidData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });
  });

  describe("GET /project", () => {
    it("should list projects", async () => {
      // Create multiple projects
      const project1 = mockProject(uniqueKey("project1"));
      const project2 = mockProject(uniqueKey("project2"));

      await request(app.getHttpServer())
        .post("/projects")
        .send(project1)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      await request(app.getHttpServer())
        .post("/projects")
        .send(project2)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/projects")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty("key");
      expect(response.body[0]).toHaveProperty("name");
    });

    it("should return count in header when _count=true", async () => {
      const project1 = mockProject(uniqueKey("project1"));

      await request(app.getHttpServer())
        .post("/projects")
        .send(project1)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/projects?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.headers["x-total-count"]).toBe("1");
    });

    it("should support pagination", async () => {
      // Create multiple projects
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post("/projects")
          .send(mockProject(`project-${i}`))
          .set("Authorization", `Bearer ${token}`)
          .expect(201);
      }

      const response = await request(app.getHttpServer())
        .get("/projects?_limit=2&_offset=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
    });

    it("should support filtering by status", async () => {
      const enabledProject = mockProject(uniqueKey("enabled-project"));
      const disabledProject = {
        ...mockProject(uniqueKey("disabled-project")),
        status: ProjectStatus.DISABLED,
      };

      await request(app.getHttpServer())
        .post("/projects")
        .send(enabledProject)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      await request(app.getHttpServer())
        .post("/projects")
        .send(disabledProject)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/projects?status=ENABLED")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].status).toBe(ProjectStatus.ENABLED);
    });

    it("should support withDeleted and onlyDeleted filters", async () => {
      // Create and delete a project
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      // Delete the project
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/projects/${project.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Test normal listing (should not include deleted)
      const normalResponse = await request(app.getHttpServer())
        .get("/projects")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(normalResponse.body).toHaveLength(0);

      // Test withDeleted (should include deleted)
      const withDeletedResponse = await request(app.getHttpServer())
        .get("/projects?withDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(withDeletedResponse.body).toHaveLength(1);

      // Test onlyDeleted (should only include deleted)
      const onlyDeletedResponse = await request(app.getHttpServer())
        .get("/projects?onlyDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(onlyDeletedResponse.body).toHaveLength(1);
      expect(onlyDeletedResponse.body[0].deleteAt).toBeDefined();
    });
  });

  describe("GET /projects/:searchCriteria", () => {
    it("should get project by id", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      const response = await request(app.getHttpServer())
        .get(`/projects/${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.id).toBe(project.id);
      expect(response.body.key).toBe(projectData.key);
    });

    it("should get project by key", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/projects/key:${projectData.key}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.key).toBe(projectData.key);
    });

    it("should return 404 for non-existent project", async () => {
      await request(app.getHttpServer())
        .get(`/projects/${new ObjectId().toString()}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });

    it("should return 404 for invalid search criteria", async () => {
      await request(app.getHttpServer())
        .get("/projects/invalid-format")
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /projects/:searchCriteria", () => {
    it("should update project by id", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      const updateData: UpdateProjectDto = {
        name: "Updated Project Name",
        status: ProjectStatus.DISABLED,
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/projects/${project.id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.status).toBe(updateData.status);
      expect(response.body.updateBy).toBe(updateData.updateBy);
    });

    it("should update project by key", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const updateData: UpdateProjectDto = {
        name: "Updated Project Name",
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/projects/key:${projectData.key}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.key).toBe(projectData.key);
    });

    it("should return 404 for non-existent project", async () => {
      const updateData: UpdateProjectDto = {
        name: "Updated Project Name",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/projects/${new ObjectId().toString()}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });

    it("should return 404 for invalid search criteria", async () => {
      const updateData: UpdateProjectDto = {
        name: "Updated Project Name",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch("/projects/invalid-format")
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("DELETE /projects/:searchCriteria", () => {
    it("should delete project by id", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/projects/${project.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Verify project is soft deleted
      const response = await request(app.getHttpServer())
        .get(`/projects/${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.deleteAt).toBeDefined();
      expect(response.body.deleteBy).toBe(superUser);
    });

    it("should delete project by key", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/projects/key:${projectData.key}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Verify project is soft deleted
      const response = await request(app.getHttpServer())
        .get(`/projects/key:${projectData.key}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.deleteAt).toBeDefined();
      expect(response.body.deleteBy).toBe(superUser);
    });
  });

  describe("POST /projects/:searchCriteria/@restore", () => {
    it("should restore deleted project by id", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      // Delete the project first
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/projects/${project.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Restore the project
      const response = await request(app.getHttpServer())
        .post(`/projects/${project.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();
    });

    it("should restore deleted project by key", async () => {
      const projectData = mockProject(uniqueKey("test-project"));

      // 先创建项目
      await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      // Delete the project first
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/projects/key:${projectData.key}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Restore the project
      const response = await request(app.getHttpServer())
        .post(`/projects/key:${projectData.key}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();
    });

    it("should throw error when trying to restore non-deleted project", async () => {
      const projectData = mockProject(uniqueKey("test-project"));
      const createResponse = await request(app.getHttpServer())
        .post("/projects")
        .send(projectData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const project = createResponse.body as Project;

      // Try to restore a non-deleted project
      await request(app.getHttpServer())
        .post(`/projects/${project.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(412); // PreconditionFailedException
    });
  });

  describe("Authentication", () => {
    it("should require authentication", async () => {
      await request(app.getHttpServer()).get("/projects").expect(401);
    });

    it("should reject invalid token", async () => {
      await request(app.getHttpServer())
        .get("/projects")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);
    });
  });
});

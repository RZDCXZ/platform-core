import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { ObjectId } from "mongodb";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AppModule } from "src/app.module";
import { JwtPayload } from "src/auth";
import { settings } from "src/config/settings";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import { Project, ProjectStatus } from "src/project/entities/project.entity";
import {
  Provider,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";

const mockProject = (projectKey: string): CreateProjectDto => ({
  key: projectKey,
  name: faker.company.name(),
  icon: faker.string.alphanumeric(),
  description: faker.lorem.sentence(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockProvider = (projectId: string) => ({
  projectId,
  name: faker.company.name(),
  type: ProviderType.ALIYUN,
  key: faker.string.alphanumeric({ length: 10 }),
  createBy: new ObjectId().toString(),
});

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Provider (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;
  let project: Project;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-provider-e2e`;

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
        expiresIn: "10s",
        subject: superUser,
      },
    );

    // Create a project first
    const projectResp = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("testproject"))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    project = projectResp.body as Project;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db!.dropDatabase();
    await app.close();
  });

  describe("POST /providers", () => {
    it("should create provider successfully", async () => {
      const createProviderDto = mockProvider(project.id);

      const response = await request(app.getHttpServer())
        .post("/providers")
        .send(createProviderDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        name: createProviderDto.name,
        key: createProviderDto.key,
        type: createProviderDto.type,
      });
      expect(response.body.project.id).toBe(project.id);
    });

    it("should fail with invalid data", async () => {
      await request(app.getHttpServer())
        .post("/providers")
        .send({
          projectId: project.id,
          name: "",
          key: "short", // Too short
          type: "INVALID_TYPE",
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should fail with non-existent project", async () => {
      const invalidProjectId = new ObjectId().toString();
      await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(invalidProjectId))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("GET /providers", () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
    });

    it("should list providers", async () => {
      const response = await request(app.getHttpServer())
        .get(`/providers?projectId=${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it("should list providers with count", async () => {
      const response = await request(app.getHttpServer())
        .get(`/providers?projectId=${project.id}&_count=true`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect(200);

      expect(response.headers["x-total-count"]).toBeDefined();
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe("GET /providers/:searchCriteria", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should get provider by id", async () => {
      const response = await request(app.getHttpServer())
        .get(`/providers/${provider.id}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.id).toBe(provider.id);
    });

    it("should return 404 for non-existent provider", async () => {
      const nonExistentId = new Types.ObjectId().toString();
      await request(app.getHttpServer())
        .get(`/providers/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("PATCH /providers/:searchCriteria", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should update provider", async () => {
      const updateData = {
        name: faker.company.name(),
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/providers/${provider.id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
    });
  });

  describe("PATCH /providers/:searchCriteria/@status", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should update provider status", async () => {
      const response = await request(app.getHttpServer())
        .patch(`/providers/${provider.id}/@status`)
        .send({
          status: ProviderStatus.DISABLED,
          updateBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.status).toBe(ProviderStatus.DISABLED);
    });
  });

  describe("DELETE /providers/:searchCriteria", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should delete provider", async () => {
      await request(app.getHttpServer())
        .delete(`/providers/${provider.id}`)
        .send({
          deleteBy: superUser,
          deleteAt: new Date(),
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);
    });
  });

  describe("POST /providers/:searchCriteria/@restore", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;

      // First delete the provider
      await request(app.getHttpServer())
        .delete(`/providers/${provider.id}`)
        .send({
          deleteBy: superUser,
          deleteAt: new Date(),
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");
    });

    it("should restore provider", async () => {
      const response = await request(app.getHttpServer())
        .post(`/providers/${provider.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect((res) => {
          if (![200, 201].includes(res.status)) {
            throw new Error(`Expected status 200 or 201, got ${res.status}`);
          }
        });

      expect(response.body.id).toBe(provider.id);
      expect(response.body.deleteAt).toBeUndefined();
    });
  });

  describe("GET /providers/:searchCriteria/quotas", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should get provider quotas", async () => {
      const response = await request(app.getHttpServer())
        .get(`/providers/${provider.id}/quotas`)
        .set("Authorization", `Bearer ${token}`)
        .set("Accept", "application/json")
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe("POST /providers/:searchCriteria/@quotas", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should update provider quotas", async () => {
      const quotasData = {
        type: 1, // ChannelType.SMS
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .post(`/providers/${provider.id}/@quotas`)
        .send(quotasData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect((res) => {
          if (![200, 201].includes(res.status)) {
            throw new Error(`Expected status 200 or 201, got ${res.status}`);
          }
        });

      expect(response.body).toBeDefined();
    });
  });

  describe("POST /providers/:searchCriteria/:channelType/@update", () => {
    let provider: Provider;

    beforeEach(async () => {
      const createResponse = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      provider = createResponse.body as Provider;
    });

    it("should update provider channel config", async () => {
      const channelData = {
        email: {
          enabled: true,
          outbox: faker.internet.email(),
        },
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .post(`/providers/${provider.id}/EMAIL/@update`)
        .send(channelData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect((res) => {
          if (![200, 201].includes(res.status)) {
            throw new Error(`Expected status 200 or 201, got ${res.status}`);
          }
        });

      expect(response.body.id).toBe(provider.id);
    });
  });
});

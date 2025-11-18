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
import { ProjectStatus } from "src/project/entities/project.entity";
import { UpdateRecipientDto } from "src/recipient/dto/update-recipient.dto";
import { Recipient } from "src/recipient/entities/recipient.entity";

import { AppModule } from "../src/app.module";
import { settings } from "../src/config/settings";

const mockProject = (projectKey: string): CreateProjectDto => ({
  key: projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
});

const mockRecipient = (projectId: string): any => ({
  userId: new ObjectId().toString(),
  projectId: projectId,
  email: faker.internet.email(),
  phone: faker.phone.number(),
  lang: ["en", "zh"],
});

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Recipient (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-recipient-e2e`;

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

  // Helper function to create a project first
  async function createProject(projectKey: string) {
    const projectData = mockProject(projectKey);
    const response = await request(app.getHttpServer())
      .post("/projects")
      .send(projectData)
      .set("Authorization", `Bearer ${token}`)
      .expect(201);
    return response.body;
  }

  describe("POST /recipients", () => {
    it("should create a recipient", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const response = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        userId: recipientData.userId,
        email: recipientData.email,
        phone: recipientData.phone,
        createBy: superUser,
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.createAt).toBeDefined();
      expect(response.body.project).toBeDefined();
    });

    it("should return validation errors for invalid data", async () => {
      const invalidData = {
        email: faker.internet.email(),
        // missing required fields
      };

      await request(app.getHttpServer())
        .post("/recipients")
        .send(invalidData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should return 404 for non-existent project", async () => {
      const recipientData = mockRecipient(new ObjectId().toString());

      await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("GET /recipients", () => {
    it("should list recipients", async () => {
      const project = await createProject("test-project");

      // Create multiple recipients
      const recipient1 = mockRecipient(project.id);
      const recipient2 = mockRecipient(project.id);

      await request(app.getHttpServer())
        .post("/recipients")
        .send(recipient1)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      await request(app.getHttpServer())
        .post("/recipients")
        .send(recipient2)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/recipients")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty("email");
      expect(response.body[0]).toHaveProperty("phone");
    });

    it("should return count in header when _count=true", async () => {
      const project = await createProject("test-project");
      const recipient1 = mockRecipient(project.id);

      await request(app.getHttpServer())
        .post("/recipients")
        .send(recipient1)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/recipients?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.headers["x-total-count"]).toBe("1");
    });

    it("should support pagination", async () => {
      const project = await createProject("test-project");

      // Create multiple recipients
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post("/recipients")
          .send(mockRecipient(project.id))
          .set("Authorization", `Bearer ${token}`)
          .expect(201);
      }

      const response = await request(app.getHttpServer())
        .get("/recipients?_limit=2&_offset=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
    });

    it("should support withDeleted and onlyDeleted filters", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      // Delete the recipient
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/recipients/${recipient.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Test normal listing (should not include deleted)
      const normalResponse = await request(app.getHttpServer())
        .get("/recipients")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(normalResponse.body).toHaveLength(0);

      // Test withDeleted (should include deleted)
      const withDeletedResponse = await request(app.getHttpServer())
        .get("/recipients?withDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(withDeletedResponse.body).toHaveLength(1);

      // Test onlyDeleted (should only include deleted)
      const onlyDeletedResponse = await request(app.getHttpServer())
        .get("/recipients?onlyDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(onlyDeletedResponse.body).toHaveLength(1);
      expect(onlyDeletedResponse.body[0].deleteAt).toBeDefined();
    });
  });

  describe("GET /recipients/:id", () => {
    it("should get recipient by id", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      const response = await request(app.getHttpServer())
        .get(`/recipients/${recipient.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.id).toBe(recipient.id);
      expect(response.body.email).toBe(recipientData.email);
    });

    it("should return 404 for non-existent recipient", async () => {
      await request(app.getHttpServer())
        .get(`/recipients/${new ObjectId().toString()}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /recipients/:id", () => {
    it("should update recipient", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      const updateData: UpdateRecipientDto = {
        email: "updated@example.com",
        phone: "+1234567890",
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/recipients/${recipient.id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.email).toBe(updateData.email);
      expect(response.body.phone).toBe(updateData.phone);
      expect(response.body.updateBy).toBe(updateData.updateBy);
    });

    it("should update recipient with empty phone", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      const updateData: UpdateRecipientDto = {
        phone: "",
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/recipients/${recipient.id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.phone).toBe(undefined);
    });

    it("should return 404 for non-existent recipient", async () => {
      const updateData: UpdateRecipientDto = {
        email: "updated@example.com",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/recipients/${new ObjectId().toString()}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("DELETE /recipients/:id", () => {
    it("should delete recipient", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/recipients/${recipient.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Verify recipient is soft deleted
      const response = await request(app.getHttpServer())
        .get(`/recipients/${recipient.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.deleteAt).toBeDefined();
      expect(response.body.deleteBy).toBe(superUser);
    });

    it("should return 404 for non-existent recipient", async () => {
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/recipients/${new ObjectId().toString()}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("POST /recipients/:id/@restore", () => {
    it("should restore deleted recipient", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      // Delete the recipient first
      const deleteData: BaseDeleteDto = {
        deleteAt: new Date(),
        deleteBy: superUser,
      };

      await request(app.getHttpServer())
        .delete(`/recipients/${recipient.id}`)
        .send(deleteData)
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // Restore the recipient
      const response = await request(app.getHttpServer())
        .post(`/recipients/${recipient.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();
    });

    it("should throw error when trying to restore non-deleted recipient", async () => {
      const project = await createProject("test-project");
      const recipientData = mockRecipient(project.id);

      const createResponse = await request(app.getHttpServer())
        .post("/recipients")
        .send(recipientData)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const recipient = createResponse.body as Recipient;

      // Try to restore a non-deleted recipient
      await request(app.getHttpServer())
        .post(`/recipients/${recipient.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(412); // PreconditionFailedException
    });

    it("should return 404 for non-existent recipient", async () => {
      await request(app.getHttpServer())
        .post(`/recipients/${new ObjectId().toString()}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("Project filtering", () => {
    it("should filter recipients by project", async () => {
      const project1 = await createProject("project-1");
      const project2 = await createProject("project-2");

      // Create recipients for different projects
      await request(app.getHttpServer())
        .post("/recipients")
        .send(mockRecipient(project1.id))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      await request(app.getHttpServer())
        .post("/recipients")
        .send(mockRecipient(project1.id))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      await request(app.getHttpServer())
        .post("/recipients")
        .send(mockRecipient(project2.id))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      // Filter by project1
      const response = await request(app.getHttpServer())
        .get(`/recipients?projectId=${project1.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      response.body.forEach((recipient: any) => {
        expect(recipient.project.id).toBe(project1.id);
      });
    });
  });

  describe("Authentication", () => {
    it("should require authentication", async () => {
      await request(app.getHttpServer()).get("/recipients").expect(401);
    });

    it("should reject invalid token", async () => {
      await request(app.getHttpServer())
        .get("/recipients")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);
    });
  });
});

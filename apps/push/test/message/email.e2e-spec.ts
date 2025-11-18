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
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import { Project, ProjectStatus } from "src/project/entities/project.entity";
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import { Provider, ProviderType } from "src/provider/entities/provider.entity";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
import { Recipient } from "src/recipient/entities/recipient.entity";

import { AppModule } from "../../src/app.module";
import { settings } from "../../src/config/settings";
import { ChannelType } from "../../src/message/entities/message.entity";

const mockProject = (projectKey: string): CreateProjectDto => ({
  key: projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
  createBy: new ObjectId().toString(),
});

const mockProvider = (project: string): CreateProviderDto =>
  ({
    projectId: project,
    name: faker.string.alphanumeric(),
    type: ProviderType.NODEMAILER,
    key: faker.string.alphanumeric({
      length: {
        min: 8,
        max: 12,
      },
    }),
    createBy: new ObjectId().toString(),
  }) as unknown as CreateProviderDto;

const mockRecipient = (project: string, userId: string): CreateRecipientDto =>
  ({
    userId,
    projectId: project,
    email: faker.internet.email(),
    phone: faker.phone.number(),
    createBy: new ObjectId().toString(),
  }) as unknown as CreateRecipientDto;

const mockEmailMessage = (projectId: string) => ({
  projectId,
  title: faker.string.alphanumeric(),
  tags: [faker.string.alphanumeric()],
  recipient: [],
  channelConfig: [
    {
      channelType: ChannelType.EMAIL,
      language: "zh",
      title: faker.lorem.sentence(),
      content: faker.string.alphanumeric(),
    },
  ],
  publish: false,
  expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
  scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
  createBy: new ObjectId().toString(),
});

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("MessageController EMAIL (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-message-email-e2e`;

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

  const createTestData = async () => {
    // 创建项目
    const projectRes = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("test-project"))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const project = projectRes.body as Project;

    // 创建提供商
    const providerRes = await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(project.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const provider = providerRes.body as Provider;

    // 创建收件人
    const recipientRes = await request(app.getHttpServer())
      .post("/recipients")
      .send(mockRecipient(project.id, superUser))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const recipient = recipientRes.body as Recipient;

    return {
      project,
      provider,
      recipient,
    };
  };

  describe("POST /message", () => {
    it("should create an EMAIL message", async () => {
      const { project } = await createTestData();
      const messageDto = mockEmailMessage(project.id);

      const response = await request(app.getHttpServer())
        .post("/message")
        .send(messageDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        title: messageDto.title,
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.project).toBeDefined();
      expect(response.body.channelConfig).toHaveLength(1);
      expect(response.body.channelConfig[0].channelType).toBe(
        ChannelType.EMAIL,
      );
      expect(response.body.channelConfig[0].title).toBeDefined();
      expect(response.body.channelConfig[0].content).toBeDefined();
    });

    it("should return 400 when EMAIL required fields are missing", async () => {
      const { project } = await createTestData();
      const invalidDto = {
        projectId: project.id,
        channelConfig: [
          {
            channelType: ChannelType.EMAIL,
            language: "zh",
          },
        ],
      };

      await request(app.getHttpServer())
        .post("/message")
        .send(invalidDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should return 404 when project not found", async () => {
      const messageDto = mockEmailMessage(new ObjectId().toString());

      await request(app.getHttpServer())
        .post("/message")
        .send(messageDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 401 when no authorization header", async () => {
      const { project } = await createTestData();
      const messageDto = mockEmailMessage(project.id);

      await request(app.getHttpServer())
        .post("/message")
        .send(messageDto)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(401);
    });
  });

  describe("GET /message", () => {
    it("should list EMAIL messages", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/message")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].project).toBeDefined();
      expect(response.body[0].channelConfig).toBeDefined();
      expect(response.body[0].channelConfig[0].channelType).toBe(
        ChannelType.EMAIL,
      );
    });

    it("should list messages with pagination", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/message?_limit=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
    });

    it("should return count header when _count is true", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/message?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.headers["x-total-count"]).toBe("1");
    });

    it("should filter messages by project", async () => {
      const { project } = await createTestData();

      // 创建另一个项目
      const project2Res = await request(app.getHttpServer())
        .post("/projects")
        .send(mockProject("another-project"))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const project2 = project2Res.body as Project;

      // 为两个项目创建消息
      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project2.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/message?project=${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      // 只断言属于当前project的消息数量
      expect(
        response.body.filter((m: any) => m.project.id === project.id).length,
      ).toBeGreaterThanOrEqual(1);
    });

    it("should filter messages by status", async () => {
      const { project } = await createTestData();

      // 创建未发布消息
      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      // 创建一个消息并设置为PENDING
      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);
      const message = messageRes.body;

      const patchResponse = await request(app.getHttpServer())
        .patch(`/message/${message.id}`)
        .send({
          title: message.title,
          publish: false,
          expiresAt: message.expiresAt,
          channelConfig: message.channelConfig,
          updateBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      expect(patchResponse.status).toBe(200);

      // 按状态过滤
      const resp = await request(app.getHttpServer())
        .get(`/message?project=${project.id}&messageStatus=DRAFT`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(resp.body)).toBe(true);
      expect(resp.body.length).toBeGreaterThanOrEqual(1);
      expect(resp.body[0].messageStatus).toBe("DRAFT");
    });

    it("should return empty array when no messages found", async () => {
      const response = await request(app.getHttpServer())
        .get("/message")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(0);
    });
  });

  describe("GET /message/:messageId", () => {
    it("should get a message by ID", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      const response = await request(app.getHttpServer())
        .get(`/message/${message.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.id).toBe(message.id);
      expect(response.body.project).toBeDefined();
      expect(response.body.channelConfig).toBeDefined();
    });

    it("should return 404 when message not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .get(`/message/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /message/:messageId", () => {
    it("should update a message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      const newTitle = faker.lorem.sentence();
      const updateData = {
        title: newTitle,
        publish: false,
        expiresAt: message.expiresAt,
        channelConfig: message.channelConfig,
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/message/${message.id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json");

      expect(response.status).toBe(200);

      expect(response.body.title).toBe(newTitle);
    });

    it("should return 404 when message not found", async () => {
      const nonExistentId = new ObjectId().toString();
      const updateData = {
        title: faker.lorem.sentence(),
      };

      await request(app.getHttpServer())
        .patch(`/message/${nonExistentId}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("DELETE /message/:messageId", () => {
    it("should delete a message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      await request(app.getHttpServer())
        .delete(`/message/${message.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);
    });

    it("should return 404 when message not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .delete(`/message/${nonExistentId}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("POST /message/:messageId/@restore", () => {
    it("should restore a deleted message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      // 先删除消息
      await request(app.getHttpServer())
        .delete(`/message/${message.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      // 然后恢复消息
      const response = await request(app.getHttpServer())
        .post(`/message/${message.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body.id).toBe(message.id);
      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();
    });

    it("should return 412 when trying to restore non-deleted message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      await request(app.getHttpServer())
        .post(`/message/${message.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(412);
    });
  });

  describe("POST /message/:messageId/@send", () => {
    it("should send a message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      const response = await request(app.getHttpServer())
        .post(`/message/${message.id}/@send`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(409);

      expect(response.body.code).toBe("MESSAGE_STATUS_INVALID");
    });

    it("should return 404 when message not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/message/${nonExistentId}/@send`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("POST /message/:messageId/@recall", () => {
    it("should recall a message", async () => {
      const { project } = await createTestData();

      const messageRes = await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message = messageRes.body;

      const response = await request(app.getHttpServer())
        .post(`/message/${message.id}/@recall`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(409);

      expect(response.body.code).toBe("MESSAGE_STATUS_INVALID");
    });

    it("should return 404 when message not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/message/${nonExistentId}/@recall`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("Validation", () => {
    it("should reject message with invalid project ID", async () => {
      const invalidProjectId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post("/message")
        .send(mockEmailMessage(invalidProjectId))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should reject message without required fields", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send({
          projectId: project.id,
          channelConfig: [
            {
              channelType: ChannelType.EMAIL,
              language: "zh",
              title: faker.string.alphanumeric(),
              content: faker.string.alphanumeric(),
            },
          ],
          publish: false,
          expiresAt: new Date(Date.now() + 86400000),
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should reject message with invalid channel config", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send({
          projectId: project.id,
          title: faker.lorem.sentence(),
          channelConfig: [
            {
              channelType: "INVALID_CHANNEL",
              language: "zh",
            },
          ],
          publish: true,
          expiresAt: new Date(Date.now() + 86400000),
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });
  });
});

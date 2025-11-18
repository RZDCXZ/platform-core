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

const mockMktSmsMessage = (
  projectId: string,
  templateId: string,
  signatureId: string,
) => ({
  projectId,
  title: faker.string.alphanumeric(),
  tags: [faker.string.alphanumeric()],
  recipient: [],
  channelConfig: [
    {
      channelType: ChannelType.MKTSMS,
      language: "zh",
      smsTemplateId: templateId,
      signatureId: signatureId,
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

describe("MessageController MKTSMS (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-message-mktsms-e2e`;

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

    // 创建短信签名
    const signatureRes = await request(app.getHttpServer())
      .post("/sms-signatures")
      .send({
        projectId: project.id,
        providerId: provider.id,
        signatureId: faker.string.alphanumeric(),
        name: `${Date.now()}-${faker.string.alphanumeric(16)}`,
        description: faker.string.alphanumeric(),
        createBy: new ObjectId().toString(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const signature = signatureRes.body;

    // 创建短信模板
    const templateRes = await request(app.getHttpServer())
      .post("/sms-templates")
      .send({
        type: "MARKETING",
        projectId: project.id,
        providerId: provider.id,
        providerTemplateId: faker.string.alphanumeric(),
        name: faker.string.alphanumeric(),
        description: faker.string.alphanumeric(),
        createBy: new ObjectId().toString(),
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const template = templateRes.body;

    return {
      project,
      provider,
      recipient,
      signature,
      template,
    };
  };

  describe("POST /message", () => {
    it("should create a MKTSMS message", async () => {
      const { project, template, signature } = await createTestData();
      const messageDto = mockMktSmsMessage(
        project.id,
        template.id,
        signature.id,
      );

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
        ChannelType.MKTSMS,
      );
      expect(response.body.channelConfig[0].smsTemplateId).toBeDefined();
      expect(response.body.channelConfig[0].signatureId).toBeDefined();
    });

    it("should return 400 when MKTSMS required fields are missing", async () => {
      const { project } = await createTestData();
      const invalidDto = {
        projectId: project.id,
        channelConfig: [
          {
            channelType: ChannelType.MKTSMS,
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
  });

  describe("GET /message", () => {
    it("should list MKTSMS messages", async () => {
      const { project, template, signature } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send(mockMktSmsMessage(project.id, template.id, signature.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/message")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].channelConfig[0].channelType).toBe(
        ChannelType.MKTSMS,
      );
    });
  });

  describe("Validation", () => {
    it("should reject MKTSMS message with invalid channel config", async () => {
      const { project } = await createTestData();

      await request(app.getHttpServer())
        .post("/message")
        .send({
          projectId: project.id,
          title: faker.lorem.sentence(),
          channelConfig: [
            {
              channelType: ChannelType.MKTSMS,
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

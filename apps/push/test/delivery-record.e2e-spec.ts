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
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import { UpdateDeliveryRecordDto } from "src/delivery-record/dto/update-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { ChannelType } from "src/message/entities/message.entity";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto } from "src/project/dto/create-project.dto";
import { Project, ProjectStatus } from "src/project/entities/project.entity";
import { CreateProviderDto } from "src/provider/dto/create-provider.dto";
import { Provider, ProviderType } from "src/provider/entities/provider.entity";
import { CreateRecipientDto } from "src/recipient/dto/create-recipient.dto";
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
  createBy: new ObjectId().toString(),
});

const mockProvider = (project: string): CreateProviderDto =>
  ({
    projectId: project,
    name: faker.string.alphanumeric(),
    type: faker.helpers.arrayElement([
      ProviderType.ALIYUN,
      ProviderType.HUOSHANYUN,
      ProviderType.NODEMAILER,
      ProviderType.POSTMARK,
    ]),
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

const mockMessage = (projectId: string) => ({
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

const mockDeliveryRecord = (
  projectId: string,
  messageId: string,
  providerId: string,
  recipientId: string,
  userId: string,
): CreateDeliveryRecordDto => ({
  projectId,
  providerId,
  messageId,
  status: DeliveryRecordStatus.PENDING,
  userId,
  recipientId,
  channelType: ChannelType.EMAIL,
  createBy: new ObjectId().toString(),
});

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("DeliveryRecordController (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-delivery-record-e2e`;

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

    // 创建消息
    const messageRes = await request(app.getHttpServer())
      .post("/message")
      .send(mockMessage(project.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);

    const message = messageRes.body;

    return {
      project,
      provider,
      recipient,
      message,
    };
  };

  describe("POST /delivery-record", () => {
    it("should create a delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider.id,
        recipient.id,
        superUser,
      );

      const response = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(deliveryRecordDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        userId: deliveryRecordDto.userId,
        channelType: deliveryRecordDto.channelType,
        status: deliveryRecordDto.status,
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.project).toBeDefined();
      expect(response.body.provider).toBeDefined();
      expect(response.body.message).toBeDefined();
      expect(response.body.recipient).toBeDefined();
    });

    it("should return 400 when required fields are missing", async () => {
      const invalidDto = {
        userId: superUser,
        channelType: ChannelType.EMAIL,
      };

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(invalidDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should return 404 when project not found", async () => {
      const { provider, recipient, message } = await createTestData();
      const deliveryRecordDto = mockDeliveryRecord(
        new ObjectId().toString(),
        message.id,
        provider.id,
        recipient.id,
        superUser,
      );

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(deliveryRecordDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when message not found", async () => {
      const { project, provider, recipient } = await createTestData();
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        new ObjectId().toString(),
        provider.id,
        recipient.id,
        superUser,
      );

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(deliveryRecordDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 401 when no authorization header", async () => {
      const { project, provider, recipient, message } = await createTestData();
      const deliveryRecordDto = mockDeliveryRecord(
        project.id,
        message.id,
        provider.id,
        recipient.id,
        superUser,
      );

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(deliveryRecordDto)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(401);
    });
  });

  describe("GET /delivery-record", () => {
    it("should list delivery records", async () => {
      const { project, provider, recipient, message } = await createTestData();

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/delivery-record")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].project).toBeDefined();
      expect(response.body[0].provider).toBeDefined();
      expect(response.body[0].message).toBeDefined();
      expect(response.body[0].recipient).toBeDefined();
    });

    it("should list delivery records with pagination", async () => {
      const { project, provider, recipient, message } = await createTestData();

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/delivery-record?_limit=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
    });

    it("should return count header when _count is true", async () => {
      const { project, provider, recipient, message } = await createTestData();

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/delivery-record?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.headers["x-total-count"]).toBe("1");
    });

    it("should filter delivery records by project", async () => {
      const { project, provider, recipient, message } = await createTestData();

      // 创建另一个项目和相关资源
      const project2Res = await request(app.getHttpServer())
        .post("/projects")
        .send(mockProject("another-project"))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const project2 = project2Res.body as Project;

      const provider2Res = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project2.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const provider2 = provider2Res.body as Provider;

      const recipient2Res = await request(app.getHttpServer())
        .post("/recipients")
        .send(mockRecipient(project2.id, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const recipient2 = recipient2Res.body as Recipient;

      const message2Res = await request(app.getHttpServer())
        .post("/message")
        .send(mockMessage(project2.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const message2 = message2Res.body;

      // 为两个项目创建投递记录
      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project2.id,
            message2.id,
            provider2.id,
            recipient2.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/delivery-record?projectId=${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].project.id).toBe(project.id);
    });

    it("should filter delivery records by status", async () => {
      const { project, provider, recipient, message } = await createTestData();

      // 创建不同状态的投递记录
      await request(app.getHttpServer())
        .post("/delivery-record")
        .send({
          ...mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
          status: DeliveryRecordStatus.PENDING,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/delivery-record")
        .send({
          ...mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
          status: DeliveryRecordStatus.SENT,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/delivery-record?status[]=SENT")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].status).toBe(DeliveryRecordStatus.SENT);
    });

    it("should return empty array when no delivery records found", async () => {
      const response = await request(app.getHttpServer())
        .get("/delivery-record")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(0);
    });
  });

  describe("GET /delivery-record/:deliveryRecordId", () => {
    it("should get a delivery record by ID", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      const response = await request(app.getHttpServer())
        .get(`/delivery-record/${deliveryRecord.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.id).toBe(deliveryRecord.id);
      expect(response.body.project).toBeDefined();
      expect(response.body.provider).toBeDefined();
      expect(response.body.message).toBeDefined();
      expect(response.body.recipient).toBeDefined();
    });

    it("should return 404 when delivery record not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .get(`/delivery-record/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /delivery-record/:deliveryRecordId", () => {
    it("should update a delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      const updateDto: UpdateDeliveryRecordDto = {
        status: DeliveryRecordStatus.SENT,
        sendAt: new Date(),
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/delivery-record/${deliveryRecord.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.status).toBe(updateDto.status);
      expect(response.body.sendAt).toBeDefined();
      expect(response.body.updateBy).toBe(updateDto.updateBy);
    });

    it("should return 404 when delivery record not found", async () => {
      const nonExistentId = new ObjectId().toString();
      const updateDto: UpdateDeliveryRecordDto = {
        status: DeliveryRecordStatus.SENT,
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/delivery-record/${nonExistentId}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("DELETE /delivery-record/:deliveryRecordId", () => {
    it("should delete a delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      await request(app.getHttpServer())
        .delete(`/delivery-record/${deliveryRecord.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);
    });

    it("should return 204 when delivery record not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .delete(`/delivery-record/${nonExistentId}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);
    });
  });

  describe("POST /delivery-record/:deliveryRecordId/@restore", () => {
    it("should restore a deleted delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      // 先删除投递记录
      await request(app.getHttpServer())
        .delete(`/delivery-record/${deliveryRecord.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      // 然后恢复投递记录
      const response = await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body.id).toBe(deliveryRecord.id);
      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();
    });

    it("should return 412 when trying to restore non-deleted delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(412);
    });
  });

  describe("POST /delivery-record/:deliveryRecordId/@recall", () => {
    it("should recall a delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send({
          ...mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
          status: DeliveryRecordStatus.SENDING,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      const response = await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@recall`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body.id).toBe(deliveryRecord.id);
      expect(response.body.status).toBe(DeliveryRecordStatus.REVOKED);
    });

    it("should return 409 when trying to recall non-SENDING delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@recall`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(409);
    });

    it("should return 404 when delivery record not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/delivery-record/${nonExistentId}/@recall`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("POST /delivery-record/:deliveryRecordId/@retry", () => {
    it("should retry a failed delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send({
          ...mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
          status: DeliveryRecordStatus.FAILED,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      const response = await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@retry`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body.id).toBe(deliveryRecord.id);
      expect(response.body.status).toBe(DeliveryRecordStatus.PENDING);
      expect(response.body.retryCount).toBe(1);
      expect(response.body.retryAt).toBeDefined();
    });

    it("should return 409 when trying to retry non-FAILED delivery record", async () => {
      const { project, provider, recipient, message } = await createTestData();

      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      await request(app.getHttpServer())
        .post(`/delivery-record/${deliveryRecord.id}/@retry`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(409);
    });

    it("should return 404 when delivery record not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/delivery-record/${nonExistentId}/@retry`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("POST /delivery-record/@webhook/postmark", () => {
    it("should handle postmark webhook", async () => {
      const { project, provider, recipient, message } = await createTestData();

      // 先创建一个投递记录
      const deliveryRecordRes = await request(app.getHttpServer())
        .post("/delivery-record")
        .send(
          mockDeliveryRecord(
            project.id,
            message.id,
            provider.id,
            recipient.id,
            superUser,
          ),
        )
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const deliveryRecord = deliveryRecordRes.body as DeliveryRecord;

      // 更新投递记录的providerMsgId
      await request(app.getHttpServer())
        .patch(`/delivery-record/${deliveryRecord.id}`)
        .send({
          providerMsgId: "test-message-id",
          updateBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      const webhookData = {
        MessageID: "test-message-id",
        RecordType: "Open",
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      // 这是一个公开端点，不需要认证
      await request(app.getHttpServer())
        .post("/delivery-record/@webhook/postmark")
        .send(webhookData)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);
    });

    it("should ignore non-Open record types", async () => {
      const webhookData = {
        MessageID: "non-open-message-id",
        RecordType: "Delivery",
        FirstOpen: true,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      await request(app.getHttpServer())
        .post("/delivery-record/@webhook/postmark")
        .send(webhookData)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);
    });

    it("should ignore FirstOpen=false", async () => {
      const webhookData = {
        MessageID: "first-open-false-message-id",
        RecordType: "Open",
        FirstOpen: false,
        ReceivedAt: new Date().toISOString(),
        Recipient: "test@example.com",
      };

      await request(app.getHttpServer())
        .post("/delivery-record/@webhook/postmark")
        .send(webhookData)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);
    });
  });
});

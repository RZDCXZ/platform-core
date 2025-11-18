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
import { ProjectStatus } from "src/project/entities/project.entity";
import { ProviderType } from "src/provider/entities/provider.entity";

import { AppModule } from "../src/app.module";
import { settings } from "../src/config/settings";

const defaultJwtPayload: JwtPayload = {
  roles: [],
  ns: "",
};

const mockProject = (projectKey: string) => ({
  key: projectKey,
  name: faker.string.alphanumeric(),
  icon: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  bundleId: faker.string.uuid(),
  status: ProjectStatus.ENABLED,
});

const mockProvider = (projectId: string) => ({
  projectId,
  name: faker.string.alphanumeric(),
  type: faker.helpers.arrayElement([
    ProviderType.ALIYUN,
    ProviderType.HUOSHANYUN,
    ProviderType.NODEMAILER,
    ProviderType.POSTMARK,
  ]),
  key: faker.string.alphanumeric({ length: 10 }),
  createBy: new ObjectId().toString(),
});

const mockSMSSignature = (projectId: string, providerId: string) => ({
  projectId,
  providerId,
  signatureId: faker.string.alphanumeric(),
  name: `${Date.now()}-${faker.string.alphanumeric(16)}`,
  description: faker.string.alphanumeric(),
});

describe("SMSSignature (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;
  let projectId: string;
  let providerId: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-sms-signature-e2e`;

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

    // 创建依赖的project和provider
    const projectRes = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("sms-signature-project"))
      .set("Authorization", `Bearer ${token}`)
      .expect(201);
    projectId = projectRes.body.id;

    const providerRes = await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(projectId))
      .set("Authorization", `Bearer ${token}`)
      .expect(201);
    providerId = providerRes.body.id;
  });

  afterEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db!.dropDatabase();
    await app.close();
  });

  describe("POST /sms-signatures", () => {
    it("should create a sms signature", async () => {
      const data = mockSMSSignature(projectId, providerId);
      const res = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(data)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      expect(res.body).toMatchObject({
        name: data.name,
        description: data.description,
        signatureId: data.signatureId,
      });
      expect(res.body.id).toBeDefined();
    });

    it("should return 400 for invalid data", async () => {
      await request(app.getHttpServer())
        .post("/sms-signatures")
        .send({ name: "only-name" })
        .set("Authorization", `Bearer ${token}`)
        .expect(400);
    });
  });

  describe("GET /sms-signatures", () => {
    it("should list sms signatures", async () => {
      await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const res = await request(app.getHttpServer())
        .get("/sms-signatures")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
    });

    it("should support pagination", async () => {
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post("/sms-signatures")
          .send(mockSMSSignature(projectId, providerId))
          .set("Authorization", `Bearer ${token}`)
          .expect(201);
      }
      const res = await request(app.getHttpServer())
        .get("/sms-signatures?_limit=2&_offset=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
      expect(res.body.length).toBe(2);
    });

    it("should return count in header when _count=true", async () => {
      await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const res = await request(app.getHttpServer())
        .get("/sms-signatures?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.headers["x-total-count"]).toBe("1");
    });
  });

  describe("GET /sms-signatures/:smsSignatureId", () => {
    it("should get sms signature by id", async () => {
      const createRes = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const id = createRes.body.id;
      const res = await request(app.getHttpServer())
        .get(`/sms-signatures/${id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body.id).toBe(id);
    });

    it("should return 404 for non-existent id", async () => {
      await request(app.getHttpServer())
        .get(`/sms-signatures/${new ObjectId().toString()}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /sms-signatures/:smsSignatureId", () => {
    it("should update sms signature", async () => {
      const createRes = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const id = createRes.body.id;
      const updateData = { name: "updated-name" };
      const res = await request(app.getHttpServer())
        .patch(`/sms-signatures/${id}`)
        .send(updateData)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body.name).toBe(updateData.name);
    });

    it("should return 404 for non-existent id", async () => {
      await request(app.getHttpServer())
        .patch(`/sms-signatures/${new ObjectId().toString()}`)
        .send({ name: "updated-name" })
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("DELETE /sms-signatures/:smsSignatureId", () => {
    it("should soft delete sms signature", async () => {
      const createRes = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const id = createRes.body.id;
      await request(app.getHttpServer())
        .delete(`/sms-signatures/${id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      // 验证软删
      const res = await request(app.getHttpServer())
        .get(`/sms-signatures/${id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(res.body.deleteAt).toBeDefined();
      expect(res.body.deleteBy).toBe(superUser);
    });
  });

  describe("POST /sms-signatures/:smsSignatureId/@restore", () => {
    it("should restore deleted sms signature", async () => {
      const createRes = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const id = createRes.body.id;
      await request(app.getHttpServer())
        .delete(`/sms-signatures/${id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .expect(204);

      const res = await request(app.getHttpServer())
        .post(`/sms-signatures/${id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      expect(res.body.deleteAt).toBeUndefined();
      expect(res.body.deleteBy).toBeUndefined();
    });

    it("should throw error when restoring non-deleted sms signature", async () => {
      const createRes = await request(app.getHttpServer())
        .post("/sms-signatures")
        .send(mockSMSSignature(projectId, providerId))
        .set("Authorization", `Bearer ${token}`)
        .expect(201);

      const id = createRes.body.id;
      await request(app.getHttpServer())
        .post(`/sms-signatures/${id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .expect(412);
    });
  });
});

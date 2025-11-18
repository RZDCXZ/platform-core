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
import { Provider, ProviderType } from "src/provider/entities/provider.entity";
import {
  SMSTemplate,
  SMSTemplateType,
} from "src/sms-template/entities/sms-template.entity";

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

const mockSMSTemplate = (projectId: string, providerId: string) => ({
  type: SMSTemplateType.MARKETING,
  projectId,
  providerId,
  providerTemplateId: faker.string.alphanumeric(),
  name: faker.string.alphanumeric(),
  description: faker.string.alphanumeric(),
  createBy: new ObjectId().toString(),
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("SMSTemplate (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-sms-template-e2e`;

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
        ...defaultJwtpayload,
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

  it("should CRUD smsTemplate", async () => {
    // 创建项目和服务商
    let resp = await request(app.getHttpServer())
      .post("/projects")
      .send(mockProject("project1"))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const project = resp.body as Project;

    resp = await request(app.getHttpServer())
      .post("/providers")
      .send(mockProvider(project.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const provider = resp.body as Provider;

    // 创建模板
    resp = await request(app.getHttpServer())
      .post("/sms-templates")
      .send(mockSMSTemplate(project.id, provider.id))
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const smsTemplate = resp.body as SMSTemplate;
    expect(smsTemplate).toBeDefined();
    expect(smsTemplate.project.id).toBe(project.id);
    expect(smsTemplate.provider.id).toBe(provider.id);

    // 查询模板列表
    resp = await request(app.getHttpServer())
      .get(`/sms-templates?projectId=${project.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Accept", "application/json")
      .expect(200);
    expect(Array.isArray(resp.body)).toBe(true);
    expect(resp.body.length).toBeGreaterThanOrEqual(1);

    // 查询单个模板
    resp = await request(app.getHttpServer())
      .get(`/sms-templates/${smsTemplate.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body.id).toBe(smsTemplate.id);

    // 更新模板
    const newName = faker.string.alphanumeric();
    resp = await request(app.getHttpServer())
      .patch(`/sms-templates/${smsTemplate.id}`)
      .send({ name: newName })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body.name).toBe(newName);

    // 删除模板
    await request(app.getHttpServer())
      .delete(`/sms-templates/${smsTemplate.id}`)
      .send({
        deleteAt: new Date(),
        deleteBy: superUser,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(204);

    // 查询已删除模板
    resp = await request(app.getHttpServer())
      .get(`/sms-templates/${smsTemplate.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body.id).toBe(smsTemplate.id);
    expect(resp.body.deleteAt).toBeDefined();

    // 恢复模板
    await request(app.getHttpServer())
      .post(`/sms-templates/${smsTemplate.id}/@restore`)
      .set("Authorization", `Bearer ${token}`)
      .set("Accept", "application/json")
      .expect((res) => {
        if (![200, 201].includes(res.status)) {
          throw new Error(`Expected status 200 or 201, got ${res.status}`);
        }
      });

    // 恢复后再次查询
    resp = await request(app.getHttpServer())
      .get(`/sms-templates/${smsTemplate.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body.id).toBe(smsTemplate.id);
  });

  it("should handle invalid create/update/delete", async () => {
    // 未知项目/服务商
    await request(app.getHttpServer())
      .post("/sms-templates")
      .send(
        mockSMSTemplate(new ObjectId().toString(), new ObjectId().toString()),
      )
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect((res) => {
        if (![404].includes(res.status)) {
          throw new Error(`Expected status 404, got ${res.status}`);
        }
      });
  });
});

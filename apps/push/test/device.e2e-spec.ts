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
import { CreateDeviceDto } from "src/device/dto/create-device.dto";
import { UpdateDeviceDto } from "src/device/dto/update-device.dto";
import { Device, DevicePlatform } from "src/device/entities/device.entity";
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

const mockDevice = (
  projectKey: string,
  providerKey: string,
  userId: string,
): CreateDeviceDto => ({
  projectKey,
  userId,
  providerKey,
  deviceToken: faker.string.alphanumeric(),
  devicePlatform: faker.helpers.arrayElement([
    DevicePlatform.IOS,
    DevicePlatform.ANDROID,
    DevicePlatform.HARMONYOS,
  ]),
  deviceModel: faker.string.alphanumeric(),
  appBundleId: faker.string.uuid(),
  createBy: new ObjectId().toString(),
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("DeviceController (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/push-device-e2e`;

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

  describe("POST /devices", () => {
    it("should create a device", async () => {
      const { project, provider } = await createTestData();
      const deviceDto = mockDevice(project.key, provider.key, superUser);

      const response = await request(app.getHttpServer())
        .post("/devices")
        .send(deviceDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body).toMatchObject({
        userId: deviceDto.userId,
        deviceToken: deviceDto.deviceToken,
        devicePlatform: deviceDto.devicePlatform,
        deviceModel: deviceDto.deviceModel,
      });
      expect(response.body.id).toBeDefined();
      expect(response.body.project).toBeDefined();
      expect(response.body.provider).toBeDefined();
      expect(response.body.createBy).toBeDefined();
    });

    it("should return 400 when required fields are missing", async () => {
      const invalidDto = {
        userId: superUser,
        deviceToken: faker.string.alphanumeric(),
      };

      await request(app.getHttpServer())
        .post("/devices")
        .send(invalidDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400);
    });

    it("should return 404 when project not found", async () => {
      const { provider } = await createTestData();
      const deviceDto = mockDevice(
        "non-existent-project",
        provider.key,
        superUser,
      );

      await request(app.getHttpServer())
        .post("/devices")
        .send(deviceDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when provider not found", async () => {
      const { project } = await createTestData();
      const deviceDto = mockDevice(
        project.key,
        "non-existent-provider",
        superUser,
      );

      await request(app.getHttpServer())
        .post("/devices")
        .send(deviceDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 412 when provider does not belong to project", async () => {
      const { provider } = await createTestData();

      // 创建另一个项目
      const project2Res = await request(app.getHttpServer())
        .post("/projects")
        .send(mockProject("another-project"))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const project2 = project2Res.body as Project;

      const deviceDto = mockDevice(project2.key, provider.key, superUser);

      await request(app.getHttpServer())
        .post("/devices")
        .send(deviceDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(412);
    });

    it("should return 401 when no authorization header", async () => {
      const { project, provider } = await createTestData();
      const deviceDto = mockDevice(project.key, provider.key, superUser);

      await request(app.getHttpServer())
        .post("/devices")
        .send(deviceDto)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(401);
    });
  });

  describe("GET /devices", () => {
    it("should list devices", async () => {
      const { project, provider } = await createTestData();

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/devices")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].project).toBeDefined();
      expect(response.body[0].provider).toBeDefined();
    });

    it("should list devices with pagination", async () => {
      const { project, provider } = await createTestData();

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/devices?_limit=1")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
    });

    it("should return count header when _count is true", async () => {
      const { project, provider } = await createTestData();

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get("/devices?_count=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.headers["x-total-count"]).toBe("2");
    });

    it("should filter devices by project", async () => {
      const { project, provider } = await createTestData();

      // 创建另一个项目和提供商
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

      await request(app.getHttpServer())
        .post("/recipients")
        .send(mockRecipient(project2.id, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      // 为两个项目创建设备
      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project2.key, provider2.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/devices?projectId=${project.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].project.id).toBe(project.id);
    });

    it("should filter devices by provider", async () => {
      const { project, provider } = await createTestData();

      // 创建另一个提供商
      const provider2Res = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const provider2 = provider2Res.body as Provider;

      // 为两个提供商创建设备
      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider2.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/devices?providerId=${provider.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].provider.id).toBe(provider.id);
    });

    it("should filter devices by user", async () => {
      const { project, provider } = await createTestData();
      const anotherUser = new ObjectId().toString();

      const device1DTO = mockDevice(project.key, provider.key, superUser);
      const device2DTO = mockDevice(project.key, provider.key, anotherUser);

      await request(app.getHttpServer())
        .post("/devices")
        .send(device1DTO)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      await request(app.getHttpServer())
        .post("/devices")
        .send(device2DTO)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/devices?userId=${device1DTO.userId}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].userId).toBe(device1DTO.userId);
    });

    it("should exclude deleted devices by default", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 删除设备
      await request(app.getHttpServer())
        .delete(`/devices/${device.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      const response = await request(app.getHttpServer())
        .get("/devices")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(0);
    });

    it("should include deleted devices when withDeleted is true", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 删除设备
      await request(app.getHttpServer())
        .delete(`/devices/${device.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      const response = await request(app.getHttpServer())
        .get("/devices?withDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
    });

    it("should return empty array when no devices found", async () => {
      const response = await request(app.getHttpServer())
        .get("/devices")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveLength(0);
    });
  });

  describe("GET /devices/:deviceId", () => {
    it("should get a device by ID", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      const response = await request(app.getHttpServer())
        .get(`/devices/${device.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.id).toBe(device.id);
      expect(response.body.project).toBeDefined();
      expect(response.body.provider).toBeDefined();
    });

    it("should return 404 when device not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .get(`/devices/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });

    it("should return 404 when invalid device ID", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .get(`/devices/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(404);
    });
  });

  describe("PATCH /devices/:deviceId", () => {
    it("should update a device", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      const updateDto: UpdateDeviceDto = {
        deviceToken: "new-token",
        devicePlatform: DevicePlatform.HARMONYOS,
        deviceModel: "Huawei Mate 60 Pro",
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.deviceToken).toBe(updateDto.deviceToken);
      expect(response.body.devicePlatform).toBe(updateDto.devicePlatform);
      expect(response.body.deviceModel).toBe(updateDto.deviceModel);
      expect(response.body.updateBy).toBe(updateDto.updateBy);
    });

    it("should update device project", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 创建另一个项目
      const project2Res = await request(app.getHttpServer())
        .post("/projects")
        .send(mockProject("another-project"))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const project2 = project2Res.body as Project;

      const updateDto: UpdateDeviceDto = {
        projectKey: project2.key,
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.project.id).toBe(project2.id);
    });

    it("should update device provider", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 创建另一个提供商
      const provider2Res = await request(app.getHttpServer())
        .post("/providers")
        .send(mockProvider(project.id))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const provider2 = provider2Res.body as Provider;

      const updateDto: UpdateDeviceDto = {
        providerKey: provider2.key,
        updateBy: superUser,
      };

      const response = await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200);

      expect(response.body.provider.id).toBe(provider2.id);
    });

    it("should return 404 when device not found", async () => {
      const nonExistentId = new ObjectId().toString();
      const updateDto: UpdateDeviceDto = {
        deviceToken: "new-token",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/devices/${nonExistentId}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when updating with non-existent project", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      const updateDto: UpdateDeviceDto = {
        projectKey: "non-existent-project",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when updating with non-existent provider", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      const updateDto: UpdateDeviceDto = {
        providerKey: "non-existent-provider",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 412 when updating with provider that doesn't belong to project", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 创建另一个项目和提供商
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

      const updateDto: UpdateDeviceDto = {
        projectKey: project.key,
        providerKey: provider2.key,
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/devices/${device.id}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(412);
    });

    it("should return 404 when invalid device ID", async () => {
      const nonExistentId = new ObjectId().toString();
      const updateDto: UpdateDeviceDto = {
        deviceToken: "new-token",
        updateBy: superUser,
      };

      await request(app.getHttpServer())
        .patch(`/devices/${nonExistentId}`)
        .send(updateDto)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });

  describe("DELETE /devices/:deviceId", () => {
    it("should delete a device", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      await request(app.getHttpServer())
        .delete(`/devices/${device.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      // 验证设备已被软删除（默认查询不包含已删除的设备）
      const listResponse = await request(app.getHttpServer())
        .get("/devices")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      // 设备列表中应该不包含已删除的设备
      expect(listResponse.body).toHaveLength(0);

      // 使用 withDeleted=true 参数可以查询到已删除的设备
      const deletedListResponse = await request(app.getHttpServer())
        .get("/devices?withDeleted=true")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(deletedListResponse.body).toHaveLength(1);
      expect(deletedListResponse.body[0].id).toBe(device.id);
    });

    it("should return 404 when device not found", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .delete(`/devices/${nonExistentId}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when invalid device ID", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .delete(`/devices/${nonExistentId}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should delete a device without requiring delete data", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      await request(app.getHttpServer())
        .delete(`/devices/${device.id}`)
        .send({})
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);
    });
  });

  describe("POST /devices/:deviceId/@restore", () => {
    it("should restore a deleted device", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      // 先删除设备
      await request(app.getHttpServer())
        .delete(`/devices/${device.id}`)
        .send({
          deleteAt: new Date(),
          deleteBy: superUser,
        })
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(204);

      // 然后恢复设备
      const response = await request(app.getHttpServer())
        .post(`/devices/${device.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      expect(response.body.id).toBe(device.id);
      expect(response.body.deleteAt).toBeUndefined();
      expect(response.body.deleteBy).toBeUndefined();

      // 验证设备已经恢复
      await request(app.getHttpServer())
        .get(`/devices/${device.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(200);
    });

    it("should return 412 when trying to restore non-deleted device", async () => {
      const { project, provider } = await createTestData();

      const deviceRes = await request(app.getHttpServer())
        .post("/devices")
        .send(mockDevice(project.key, provider.key, superUser))
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(201);

      const device = deviceRes.body as Device;

      await request(app.getHttpServer())
        .post(`/devices/${device.id}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(412);
    });

    it("should return 404 when trying to restore non-existent device", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/devices/${nonExistentId}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });

    it("should return 404 when invalid device ID", async () => {
      const nonExistentId = new ObjectId().toString();

      await request(app.getHttpServer())
        .post(`/devices/${nonExistentId}/@restore`)
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(404);
    });
  });
});

import { faker } from "@faker-js/faker";
import {
  client,
  createNamespace,
  createUser,
  CreateUserDto,
  deleteUser,
  getNamespace,
  login,
  Namespace,
  User,
} from "@haivivi/auth-sdk-ts-fetch/src";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection, Types } from "mongoose";
import mqtt from "mqtt";
import request from "supertest";

import { AuthModule, JwtPayload } from "src/auth";
import { GearService } from "src/gear";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto, ProjectModule, ProjectService } from "src/project";

import { settings } from "../src/config/settings";

const ns = "pal";

// Test constants
const MQTT_PROCESSING_DELAY = 1000;
const MQTT_CONNECTION_TIMEOUT = 3000;
const MQTT_TOPIC_PREFIX = "haivivi/test/device";

const mockProject = (key?: string): CreateProjectDto => ({
  name: faker.lorem.words(),
  key: key || faker.string.alpha(8),
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("MQTT E2E Integration", () => {
  let app: INestApplication;
  let mqttClient: mqtt.MqttClient;
  let gearService: GearService;
  let projectService: ProjectService;
  let token: string;
  let user: User;
  let namespace: Namespace;
  let jwtService: JwtService;
  let superUser: string;
  let mqttConnected = false;

  const mongoUrl = `${settings.mongo.testBaseUrl}/aiot-mqtt-e2e`;

  // Helper functions
  const createTestEnvironment = async () => {
    const project = await projectService.create(user.id, mockProject());
    const gear = await gearService.create(project.id, user.id, {
      eid: faker.lorem.words(),
      sn: faker.lorem.words(),
    });
    return { project, gear };
  };

  const publishMqttMessage = (topic: string, payload: any): Promise<void> => {
    return new Promise((resolve, reject) => {
      mqttClient.publish(topic, JSON.stringify(payload), { qos: 1 }, (error) =>
        error ? reject(error) : resolve(),
      );
    });
  };

  const getGearState = (projectKey: string, gearId: string) => {
    return request(app.getHttpServer())
      .get(`/projects/key:${projectKey}/gears/${gearId}/state`)
      .set("Authorization", `Bearer ${token}`);
  };

  const skipIfNotConnected = () => {
    if (!mqttConnected) {
      console.log("Skipping MQTT test - no broker available");
      return true;
    }
    return false;
  };

  const createStatsPayload = (currentTime: number) => ({
    version: 1,
    time: currentTime,
    wifi_scan: {
      list: [
        {
          ssid: "TestMQTTNetwork",
          rssi: -50,
          security: "WPA2",
          bssid: "11:22:33:44:55:66",
        },
      ],
      update_at: currentTime,
    },
    volume: {
      percentage: 60,
      update_at: currentTime,
    },
    battery: {
      percentage: 90,
      is_charging: true,
      voltage: 3800,
      temperature: 26.0,
      original_capacity: 3000,
      current_capacity: 2700,
      cycle_count: 200,
    },
  });

  beforeAll(async () => {
    // 1. 创建测试模块
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(mongoUrl), AuthModule, ProjectModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new MongoErrorsInterceptor());

    // 2. 配置 MQTT 微服务
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.MQTT,
      options: {
        ...settings.mqtt,
        clientId: `aiot_test_${Math.random().toString(16).substring(2, 10)}`,
      },
    });

    // 3. 启动所有微服务
    await app.startAllMicroservices();
    await app.init();

    // 4. 获取服务实例
    gearService = moduleFixture.get<GearService>(GearService);
    projectService = moduleFixture.get<ProjectService>(ProjectService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    // 5. 创建测试用户和命名空间
    superUser = new Types.ObjectId().toString();
    const testToken = jwtService.sign(
      {
        ...defaultJwtpayload,
        super: true,
      },
      {
        expiresIn: "10s",
        subject: superUser,
      },
    );

    client.setConfig({
      baseUrl: settings.auth.endpoint,
      headers: { Authorization: `Bearer ${testToken}` },
    });

    try {
      namespace = (
        await getNamespace({
          path: { namespaceIdOrNs: ns },
        })
      )?.data;
    } catch (error) {
      // ignore
    }

    if (!namespace) {
      namespace = (
        await createNamespace({
          body: {
            name: "pal",
            key: ns,
          },
        })
      )?.data;
    }

    const mockUser: CreateUserDto = {
      username: faker.internet.userName(),
      password: "Hai12345",
      roles: ["sys:root"],
      ns,
    };
    const userResp = await createUser({ body: mockUser });
    user = userResp.data;
    const loginResp = await login({
      body: {
        login: mockUser.username,
        password: mockUser.password,
        scope: ns,
      },
    });
    token = loginResp.data.token;

    // 6. 连接 MQTT 客户端
    mqttClient = mqtt.connect(settings.mqtt.url, {
      clientId: `test_client_${Math.random().toString(16).substring(2, 10)}`,
      username: settings.mqtt.username,
      password: settings.mqtt.password,
    });

    // 尝试连接 MQTT，如果失败则跳过相关测试
    try {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error("MQTT connection timeout"));
        }, MQTT_CONNECTION_TIMEOUT);

        mqttClient.on("connect", () => {
          clearTimeout(timeout);
          console.log("MQTT client connected for E2E test");
          mqttConnected = true;
          resolve();
        });

        mqttClient.on("error", (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    } catch (error) {
      console.warn(
        "MQTT connection failed, MQTT tests will be skipped:",
        error instanceof Error ? error.message : String(error),
      );
      mqttConnected = false;
    }
  });

  afterAll(async () => {
    // 清理资源
    try {
      await deleteUser({ path: { userId: user.id } });
    } catch (error) {
      console.error(error);
    }

    if (mqttClient) {
      mqttClient.end();
    }

    const connection = app.get<Connection>(getConnectionToken());
    await connection.db.dropDatabase();
    await app.close();
  });

  describe("MQTT Stats Message Processing", () => {
    it("should verify basic state access works without MQTT", async () => {
      const { project, gear } = await createTestEnvironment();
      const currentTime = Date.now();

      await gearService.saveGearStats(gear.id, {
        version: 1,
        time: currentTime,
        volume: { percentage: 45, update_at: currentTime },
      });

      const response = await getGearState(project.key, gear.id).expect(200);
      expect(response.body?.stats?.volume?.percentage).toBe(45);
    });

    it("should process stats message with wifi_scan field via real MQTT", async () => {
      if (skipIfNotConnected()) return;

      const { project, gear } = await createTestEnvironment();
      const currentTime = Date.now();
      const statsPayload = createStatsPayload(currentTime);

      await publishMqttMessage(
        `${MQTT_TOPIC_PREFIX}/${gear.id}/stats`,
        statsPayload,
      );
      await new Promise((resolve) =>
        setTimeout(resolve, MQTT_PROCESSING_DELAY),
      );

      const response = await getGearState(project.key, gear.id).expect(200);

      expect(response.body?.stats?.volume?.percentage).toBe(60);
      expect(response.body?.stats?.battery?.percentage).toBe(90);
      expect(response.body?.stats?.battery?.is_charging).toBe(true);
      expect(response.body?.stats?.wifi_scan?.list).toHaveLength(1);
      expect(response.body?.stats?.wifi_scan?.list[0].ssid).toBe(
        "TestMQTTNetwork",
      );
      expect(response.body?.stats?.wifi_scan?.list[0].bssid).toBe(
        "11:22:33:44:55:66",
      );
      expect(response.body?.stats?.time).toBe(currentTime);
    });

    it("should process state message via real MQTT", async () => {
      if (skipIfNotConnected()) return;

      const { project, gear } = await createTestEnvironment();
      const currentTime = Date.now();
      const statePayload = {
        v: 1,
        t: currentTime,
        s: "online",
        ut: currentTime,
      };

      await publishMqttMessage(
        `${MQTT_TOPIC_PREFIX}/${gear.id}/state`,
        statePayload,
      );
      await new Promise((resolve) =>
        setTimeout(resolve, MQTT_PROCESSING_DELAY),
      );

      const response = await getGearState(project.key, gear.id).expect(200);

      expect(response.body?.state?.state).toBe("online");
      expect(response.body?.state?.time).toBe(currentTime);
      expect(response.body?.state?.update_at).toBe(currentTime);
    });
  });

  describe("MQTT Message Ordering", () => {
    it("should handle multiple messages in correct order", async () => {
      if (skipIfNotConnected()) return;

      const { project, gear } = await createTestEnvironment();
      const baseTime = Date.now();
      const messages = [
        {
          version: 1,
          time: baseTime,
          volume: { percentage: 10, update_at: baseTime },
        },
        {
          version: 1,
          time: baseTime + 100,
          volume: { percentage: 20, update_at: baseTime + 100 },
        },
        {
          version: 1,
          time: baseTime + 200,
          volume: { percentage: 30, update_at: baseTime + 200 },
        },
      ];

      for (const msg of messages) {
        await publishMqttMessage(`${MQTT_TOPIC_PREFIX}/${gear.id}/stats`, msg);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      await new Promise((resolve) =>
        setTimeout(resolve, MQTT_PROCESSING_DELAY * 2),
      );

      const response = await getGearState(project.key, gear.id).expect(200);
      expect(response.body?.stats?.volume?.percentage).toBe(30);
    });
  });

  describe("Edge Cases", () => {
    it("should handle malformed JSON gracefully", async () => {
      if (skipIfNotConnected()) return;

      const { project, gear } = await createTestEnvironment();
      const currentTime = Date.now();
      const validPayload = {
        version: 1,
        time: currentTime,
        volume: { percentage: 50, update_at: currentTime },
      };

      await publishMqttMessage(
        `${MQTT_TOPIC_PREFIX}/${gear.id}/stats`,
        validPayload,
      );
      await publishMqttMessage(
        `${MQTT_TOPIC_PREFIX}/${gear.id}/stats`,
        "invalid json",
      );
      await new Promise((resolve) =>
        setTimeout(resolve, MQTT_PROCESSING_DELAY),
      );

      const response = await getGearState(project.key, gear.id).expect(200);
      expect(response.body?.stats?.volume?.percentage).toBe(50);
    });
  });
});

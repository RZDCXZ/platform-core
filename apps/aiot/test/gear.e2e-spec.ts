import { faker } from "@faker-js/faker";
import {
  client,
  createNamespace,
  createSession,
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
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { splitShortTimeSpan } from "@repo/ts-utils/helpers";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AuthModule, JwtPayload } from "src/auth";
import { GearService } from "src/gear";
import { MongoErrorsInterceptor } from "src/mongo";
import { CreateProjectDto, ProjectModule, ProjectService } from "src/project";

import { settings } from "../src/config/settings";

const ns = "pal";

const mockProject = (key = "key"): CreateProjectDto => ({
  name: faker.lorem.words(),
  key,
});

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};

describe("Gear crud (e2e)", () => {
  let app: INestApplication;
  let gearService: GearService;
  let projectService: ProjectService;
  let token: string;
  let user: User;
  let namespace: Namespace;
  let jwtService: JwtService;
  let superUser: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/aiot-gear-e2e`;

  beforeEach(async () => {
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
    await app.init();

    gearService = moduleFixture.get<GearService>(GearService);
    projectService = moduleFixture.get<ProjectService>(ProjectService);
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

    client.setConfig({
      baseUrl: settings.auth.endpoint,
      headers: { Authorization: `Bearer ${token}` },
    });

    try {
      namespace = (
        await getNamespace({
          path: { namespaceIdOrNs: ns },
        })
      )?.data;
    } catch (error) {}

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
  });

  afterEach(async () => {
    try {
      await deleteUser({ path: { userId: user.id } });
    } catch (error) {
      console.error(error);
    }
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    await app.close();
  });

  it("Create gear sign token(Guard)", async () => {
    const project = await projectService.create(user.id, {
      ...mockProject(),
    });

    const gear = await gearService.create(project.id, user.id, {
      eid: faker.lorem.words(),
      sn: faker.lorem.words(),
    });

    // bindTo 不存在时，返回 404
    await request(app.getHttpServer())
      .post(`/projects/${project.key}/gears/${gear.id}/@signToken`)
      .set("Authorization", `Bearer ${token}`)
      .expect(404);

    // 创建会话
    const [spanK, unitK] = splitShortTimeSpan("2y");
    await createSession({
      body: {
        uid: user.id,
        key: gear.eid,
        client: gear.id,
        expireAt: dayjs().add(spanK, unitK).toDate(),
        tokenExpiresIn: "6h",
      },
    });

    // 绑定用户
    await gearService.update(gear.id, { bindTo: user.id });
    const resp = await request(app.getHttpServer())
      .post(`/projects/${project.key}/gears/${gear.id}/@signToken`)
      .set("Authorization", `Bearer ${token}`)
      .expect(201);

    expect(resp.body.keyId).toEqual(gear.id);
    expect(resp.body).toHaveProperty("key");
    expect(resp.body).toHaveProperty("token");
    expect(resp.body).toHaveProperty("expiryUnixSec");
  });

  it("Get gear state", async () => {
    const project = await projectService.create(user.id, {
      ...mockProject(),
    });
    const gear = await gearService.create(project.id, user.id, {
      eid: faker.lorem.words(),
      sn: faker.lorem.words(),
    });
    const time = new Date().getTime();
    const state = "ready";
    await gearService.saveGearState(gear.id, {
      v: 1,
      t: time,
      s: state,
      ut: time,
    });
    const resp = await request(app.getHttpServer())
      .get(`/projects/${project.key}/gears/${gear.id}/state`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    expect(resp.body?.state?.time).toEqual(time);
    expect(resp.body?.state?.state).toEqual(state);
  });
});

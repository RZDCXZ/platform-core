import { faker } from "@faker-js/faker";
import {
  deleteSession,
  getSession,
  listSessions,
} from "@haivivi/auth-sdk-ts-fetch";
import {
  client,
  createNamespace,
  createUser,
  CreateUserDto,
  deleteUser,
  getNamespace,
  listUsers,
  login,
  Namespace,
  User,
} from "@haivivi/auth-sdk-ts-fetch/src";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AuthModule, JwtPayload } from "src/auth";
import { MongoErrorsInterceptor } from "src/mongo";
import {
  CreateProjectDto,
  Project,
  ProjectModule,
  ProjectService,
} from "src/project";

import { settings } from "../src/config/settings";

const defaultJwtpayload: JwtPayload = {
  roles: [],
  ns: "",
};
const ns = "pal";

const mockProject = (key = "key"): CreateProjectDto => ({
  name: faker.lorem.words(),
  key,
});

describe("Gear crud (e2e)", () => {
  let app: INestApplication;
  let projectService: ProjectService;
  let user: User;
  let token: string;
  let namespace: Namespace;
  let jwtService: JwtService;
  let project: Project;

  const mongoUrl = `${settings.mongo.testBaseUrl}/aiot-reset-session-e2e`;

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
    projectService = moduleFixture.get<ProjectService>(ProjectService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    const superUser = new Types.ObjectId().toString();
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
    project = await projectService.create(user.id, {
      ...mockProject(),
    });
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

  it("创建gear时会自动创建session", async () => {
    const device = {
      eid: faker.string.uuid(),
      sn: faker.helpers
        .arrayElements(Array.from("0123456789ABCDEFGHJKMNPQRSTVWXYZ"), 16)
        .join(""),
    };
    const res = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/gears`)
      .send(device)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json");
    expect(res.status).toEqual(201);
    const gear = res.body;
    // 验证namespace被正确创建
    const namespaceRes = await getNamespace({
      path: { namespaceIdOrNs: `${settings.init.scope.project}/${project.id}` },
    });
    const namespace = namespaceRes.data;
    expect(namespace).toBeDefined();
    expect(namespace.key).toEqual(project.id);
    expect(namespace.parent).toEqual(settings.init.scope.project);
    // 验证user被正确创建
    const userRes = await listUsers({ query: { username: gear.id } });
    expect(userRes.data).toHaveLength(1);
    const user = userRes.data[0];
    expect(user).toBeDefined();
    expect(user.username).toEqual(gear.id);
    expect(user.ns).toEqual(`${settings.init.scope.project}/${project.id}`);
    // 验证session被正确创建
    const sessionRes = await listSessions({ query: { uid: user.id } });
    expect(sessionRes.data).toHaveLength(1);
    const session = sessionRes.data[0];
    expect(session.key).toEqual(gear.eid);
    expect(dayjs(session.expireAt).year()).toEqual(2099);

    await deleteSession({ path: { sessionId: session.id } });
  });

  it("删除gear时会删除对应session和user", async () => {
    const device = {
      eid: faker.string.uuid(),
      sn: faker.helpers
        .arrayElements(Array.from("0123456789ABCDEFGHJKMNPQRSTVWXYZ"), 16)
        .join(""),
    };
    // 创建一个gear
    const gearRes = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/gears`)
      .send(device)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json");
    const gear = gearRes.body;
    // 此时session被正确创建
    const sessionResBefore = await listSessions({ query: { key: gear.eid } });
    expect(sessionResBefore.data).toHaveLength(1);

    // 删除gear
    const deleteRes = await request(app.getHttpServer())
      .delete(`/projects/key:${project.key}/gears/${gear.id}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json");
    expect(deleteRes.status).toEqual(204);
    // 验证gear对应的user已不存在
    const usersRes = await listUsers({ query: { username: gear.id } });
    expect(usersRes.data).toHaveLength(0);
    // 验证gear对应的session已不存在
    const sessionResAfter = await listSessions({ query: { key: gear.eid } });
    expect(sessionResAfter.data).toHaveLength(0);
  });

  it("更新gear的SN或EID会刷新session", async () => {
    const device = {
      eid: faker.string.uuid(),
      sn: faker.helpers
        .arrayElements(Array.from("0123456789ABCDEFGHJKMNPQRSTVWXYZ"), 16)
        .join(""),
    };
    // 创建一个gear
    const gearRes = await request(app.getHttpServer())
      .post(`/projects/key:${project.key}/gears`)
      .send(device)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json");
    const gear = gearRes.body;
    // 此时session被正确创建
    const sessionResBefore = await listSessions({ query: { key: gear.eid } });
    expect(sessionResBefore.data).toHaveLength(1);
    const sessionBefore = sessionResBefore.data[0];

    const device2 = {
      eid: faker.string.uuid(),
      sn: faker.helpers
        .arrayElements(Array.from("0123456789ABCDEFGHJKMNPQRSTVWXYZ"), 16)
        .join(""),
    };

    // 更新gear
    const updateRes = await request(app.getHttpServer())
      .patch(`/projects/key:${project.key}/gears/${gear.id}`)
      .send(device2)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json");
    expect(updateRes.status).toEqual(200);
    // 原先的session已经被清除
    await expect(
      getSession({ path: { sessionId: sessionBefore.id } }),
    ).rejects.toMatchObject({
      status: 404,
      response: {
        code: "SESSION_NOT_FOUND",
      },
    });
    // 新的session被创建
    const sessionResAfter = await listSessions({
      query: { key: updateRes.body.eid },
    });
    expect(sessionResAfter.data).toHaveLength(1);
    const sessionAfter = sessionResAfter.data[0];
    expect(sessionBefore.id).not.toEqual(sessionAfter.id);

    await deleteSession({ path: { sessionId: sessionAfter.id } });
  });
});

import fs from "fs";

import { faker } from "@faker-js/faker";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Connection } from "mongoose";
import request from "supertest";

import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { AuthModule, JwtPayload } from "src/auth";
import { Role } from "src/common";
import { settings } from "src/config/settings";
import { MeModule } from "src/me";
import { MongoErrorsInterceptor } from "src/mongo";
import { NamespaceModule, NamespaceService } from "src/namespace";
import { UserModule, UserService } from "src/user";

describe("User crud (e2e)", () => {
  let app: INestApplication;
  let token: string;
  let namespaceService: NamespaceService;
  let userService: UserService;
  let jwtService: JwtService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/user-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        JwtModule.register({
          global: true,
          privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
          signOptions: {
            allowInsecureKeySizes: true,
            algorithm: "RS256",
            expiresIn: "60d",
          },
        }),
        AuthModule,
        UserModule,
        NamespaceModule,
        MeModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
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

    namespaceService = moduleFixture.get<NamespaceService>(NamespaceService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    userService = moduleFixture.get<UserService>(UserService);
    const user = await userService.upsert({
      username: "xxxxx",
      ns: "xxx",
    });
    const jwtpayload: JwtPayload = {
      roles: [Role.ADMIN],
      ns: "",
    };
    token = jwtService.sign(jwtpayload, {
      expiresIn: "10s",
      subject: user.id,
    });
  });

  afterEach(async () => {
    await (app.get(getConnectionToken()) as Connection).db.dropDatabase();
    await app.close();
  });

  it("Create user", async () => {
    // ns 不存在
    await request(app.getHttpServer())
      .post("/users")
      .send({
        password: "^tR123456",
        username: "kitty",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    await namespaceService.create({
      name: faker.company.name(),
      key: "a",
    });
    await namespaceService.create({
      name: faker.company.name(),
      key: "b",
      parent: "a",
    });

    // password 不合法
    await request(app.getHttpServer())
      .post("/users")
      .send({
        password: "a1234abcd",
        username: "kitty",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    await namespaceService.upsert({
      name: faker.company.name(),
      key: "a",
      passwordRegExp: "^[a-zA-Z][a-zA-Z0-9]{8,64}$",
    });

    // ns 存在 且 password 合法
    const userResp = await request(app.getHttpServer())
      .post("/users")
      .send({
        password: "a1234abcd",
        username: "kitty",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(201);
    const user = userResp.body;
    expect(user.ns).toBe("a/b");

    // username 不合法
    await request(app.getHttpServer())
      .post("/users")
      .send({
        password: "a1234abcd",
        username: "1",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // email 不合法
    await request(app.getHttpServer())
      .post("/users")
      .send({
        password: "a1234abcd",
        email: "11111",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
  });

  it("Update user", async () => {
    const user1 = await userService.upsert({
      username: "user1",
      ns: "ns1",
    });

    // ns 不存在
    await request(app.getHttpServer())
      .patch(`/users/${user1.id}`)
      .send({
        password: "^tR123456",
        username: "kitty",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(404);

    await namespaceService.create({
      name: faker.company.name(),
      key: "a",
    });
    await namespaceService.create({
      name: faker.company.name(),
      key: "b",
      parent: "a",
    });

    // ns 存在
    const userResp = await request(app.getHttpServer())
      .patch(`/users/${user1.id}`)
      .send({
        password: "^tR123456",
        username: "kitty",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const user = userResp.body;
    expect(user.ns).toBe("a/b");

    // 登录, 保证密码更新生效
    await request(app.getHttpServer())
      .post("/me/@login")
      .send({
        scope: "a",
        login: "kitty",
        password: "^tR123456",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);

    // username 不合法
    await request(app.getHttpServer())
      .patch(`/users/${user1.id}`)
      .send({
        password: "^tR123456",
        username: "1a@22",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    // email 不合法
    await request(app.getHttpServer())
      .patch(`/users/${user1.id}`)
      .send({
        password: "^tR123456",
        email: "1a@22",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);

    await namespaceService.upsert({
      name: faker.company.name(),
      key: "a",
      passwordRegExp: "^[a-zA-Z][a-zA-Z0-9]{8,64}$",
    });

    // password 不合法
    await request(app.getHttpServer())
      .patch(`/users/${user1.id}`)
      .send({
        password: "^tR123456",
        ns: "a/b",
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(400);
  });
});

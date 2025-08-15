import fs from "fs";

import { INestApplication } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { MongooseModule, getConnectionToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { ObjectId } from "mongodb";
import { Connection, Types } from "mongoose";
import request from "supertest";

import { AccessControlModule, PmsAccessControlGuard } from "src/access-control";
import { AuthModule } from "src/auth";
import { settings } from "src/config";
import { DeviceModule } from "src/device";
import { DeviceGenRecordModule } from "src/device-gen-record";
import { HelloController } from "src/hello.controller";
import { MaterialModule } from "src/material";
import { ProductModule, ProductService } from "src/product";
import { ResellerModule } from "src/reseller";

describe("Access control (e2e)", () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let productService: ProductService;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pms-access-control-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        AccessControlModule,
        ProductModule,
        MaterialModule,
        DeviceModule,
        DeviceGenRecordModule,
        ResellerModule,
        JwtModule.register({
          global: true,
          privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
          signOptions: {
            allowInsecureKeySizes: true,
            algorithm: "RS256",
            expiresIn: "60d",
          },
        }),
      ],
      controllers: [HelloController],
      providers: [
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
        {
          provide: APP_GUARD,
          useFactory: (reflector, accessControlService) =>
            new PmsAccessControlGuard(reflector, accessControlService),
          inject: [Reflector, AccessControlService],
        },
      ],
    })
      .overrideProvider(AccessControlService)
      .useFactory({
        factory: () => {
          const accessControlService = new AccessControlService();
          jest
            .spyOn(accessControlService, "loadAccessRouteMap")
            .mockReturnValue({
              "*, *": "sys:root,sys:service,pms:admin",
              "GET, /products": "pms:user",
              "GET, /products/*": "pms:user",
              "GET, /devices": "pms:device_manager",
              "GET, /resellers": "!pms:user",
              "POST, /device-gen-records/*/\\@provision":
                "sys:manufacturer-bot",
            });
          return accessControlService;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    productService = moduleFixture.get<ProductService>(ProductService);
  });

  afterEach(async () => {
    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("access control for public api", async () => {
    await request(app.getHttpServer())
      .get("/hello")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
  });

  it("access control for protected api", async () => {
    const product = await productService.create({
      name: "test",
      sku: "sku",
    });

    // 认证失败
    await request(app.getHttpServer())
      .get("/materials")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(401);

    // super 用户
    await request(app.getHttpServer())
      .get("/materials")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { super: true },
          {
            expiresIn: "10s",
            subject: new Types.ObjectId().toString(),
          },
        )}`,
      )
      .expect(200);

    // 错误的请求方法 无权限
    await request(app.getHttpServer())
      .patch(`/products/${product.id}`)
      .send({
        sku: "test",
      })
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pms:user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    await request(app.getHttpServer())
      .get(`/products/${product.id}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pms:user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(200);

    // 无权限 (正向)
    await request(app.getHttpServer())
      .get("/devices")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    // 无权限 (反向)
    await request(app.getHttpServer())
      .get("/resellers")
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pms:user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);
  });

  it("access control for device provision api", async () => {
    const genRecordId = new ObjectId().toString();

    // 无权限 - 没有 sys:manufacturer-bot 角色
    await request(app.getHttpServer())
      .post(`/device-gen-records/${genRecordId}/@provision`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["pms:user"] },
          {
            expiresIn: "10s",
            subject: "xxxx",
          },
        )}`,
      )
      .expect(403);

    // 有权限 - sys:manufacturer-bot 角色
    await request(app.getHttpServer())
      .post(`/device-gen-records/${genRecordId}/@provision`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .send({ imei: ["867322040001234"] })
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { roles: ["sys:manufacturer-bot"] },
          {
            expiresIn: "10s",
            subject: new Types.ObjectId().toString(),
          },
        )}`,
      )
      .expect(404); // 期望 404 因为设备不存在，但权限检查通过了

    // super 用户应该也有权限
    await request(app.getHttpServer())
      .post(`/device-gen-records/${genRecordId}/@provision`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .send({ imei: ["867322040001234"] })
      .set(
        "Authorization",
        `Bearer ${jwtService.sign(
          { super: true },
          {
            expiresIn: "10s",
            subject: new Types.ObjectId().toString(),
          },
        )}`,
      )
      .expect(404); // 期望 404 因为设备不存在，但权限检查通过了
  });
});

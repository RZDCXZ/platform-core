import fs from "fs";

import { faker } from "@faker-js/faker";
import { deleteUser, User } from "@haivivi/auth-sdk-ts-fetch";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { Connection } from "mongoose";
import request from "supertest";

import { AuthModule } from "src/auth";
import { settings } from "src/config";
import {
  Device,
  DeviceModule,
  DeviceService,
  DeviceStockStatus,
} from "src/device";
import { Reseller, ResellerModule, ResellerService } from "src/reseller";
import { StockTxnOutboundType, StockTxnStatus } from "src/stock-txn";

import { mockUser } from "./factory";

describe("create-report (e2e)", () => {
  let app: INestApplication;
  let deviceService: DeviceService;
  let resellerService: ResellerService;
  let device: Device;
  let mockReseller: Reseller;
  let user: User;
  let token: string;

  const mongoUrl = `${settings.mongo.testBaseUrl}/pms-device-stock-e2e`;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUrl),
        AuthModule,
        DeviceModule,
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
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    deviceService = moduleFixture.get<DeviceService>(DeviceService);
    resellerService = moduleFixture.get<ResellerService>(ResellerService);

    const mocked = await mockUser(true);
    user = mocked.user;
    token = mocked.token;

    device = await deviceService.create({
      eid: faker.string.uuid(),
      sn: faker.string.uuid(),

      name: faker.person.fullName(),
      sku: faker.string.uuid(),
    });

    mockReseller = await resellerService.create({
      name: faker.person.fullName(),
      bu: "pal",
    });
  });

  afterEach(async () => {
    await deleteUser({ path: { userId: user.id } });
    // drop the database
    const connection = app.get<Connection>(getConnectionToken()); // 获取连接
    await connection.db.dropDatabase(); // 使用从 MongooseModule 中获得的连接删除数据库
    // close app
    await app.close();
  });

  it("device stock state update", async () => {
    // 入库
    const inboundResp = await request(app.getHttpServer())
      .post(`/devices/${device.id}/@inbound`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const inbound = inboundResp.body;
    expect(inbound).toBeDefined();
    const { status, outboundType, reseller, lastStockTxn, updateAt } =
      inbound.stockState;
    expect(status).toBe(DeviceStockStatus.IN_STOCK);
    expect(outboundType).toBeUndefined();
    expect(reseller).toBeUndefined();
    expect(lastStockTxn).toBeDefined();
    expect(lastStockTxn.success).toBe(1);
    expect(lastStockTxn.status).toBe(StockTxnStatus.COMPLETED);
    expect(lastStockTxn.completeAt).toBeDefined();
    expect(updateAt).toBeDefined();

    // 出库
    const outboundResp = await request(app.getHttpServer())
      .post(`/devices/${device.id}/@outbound`)
      .send({
        outboundType: StockTxnOutboundType.WHOLESALE,
        resellerId: mockReseller.id,
      })
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .expect(200);
    const outbound = outboundResp.body;
    expect(inbound).toBeDefined();
    const {
      status: _status,
      outboundType: _outboundType,
      reseller: _reseller,
      lastStockTxn: _lastStockTxn,
      updateAt: _updateAt,
    } = outbound.stockState;
    expect(_status).toBe(DeviceStockStatus.STOCK_OUT);
    expect(_outboundType).toBe(StockTxnOutboundType.WHOLESALE);
    expect(_reseller).toBeDefined();
    expect(_reseller.id).toBe(mockReseller.id);
    expect(_reseller.lastOutboundAt).toBeDefined();
    expect(_reseller.lastOutboundQty).toBe(1);
    expect(_reseller.totalOutboundQty).toBe(1);
    expect(_lastStockTxn).toBeDefined();
    expect(_lastStockTxn.success).toBe(1);
    expect(_lastStockTxn.status).toBe(StockTxnStatus.COMPLETED);
    expect(_lastStockTxn.completeAt).toBeDefined();
    expect(_updateAt).toBeDefined();
    expect(_updateAt).not.toBe(updateAt);
  });
});

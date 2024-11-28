import { faker } from '@faker-js/faker';
import { CoreAPIClient, User } from '@haivivi/auth-sdk-ts';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

import { AppModule } from 'src/app.module';
import { Device, DeviceService, DeviceStockStatus } from 'src/device';
import { Reseller, ResellerService } from 'src/reseller';
import { StockTxnOutboundType, StockTxnStatus } from 'src/stock-txn';

import { mockUser } from './factory';

describe('create-report (e2e)', () => {
  let app: INestApplication;
  let deviceService: DeviceService;
  let resellerService: ResellerService;
  let device: Device;
  let mockReseller: Reseller;
  let user: User;
  let token: string;
  let authClient: CoreAPIClient;
  let mongod: MongoMemoryServer;

  // const mongoUrl = 'mongodb://localhost/device-stock-e2e';

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MongooseModule.forRoot(uri), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();

    deviceService = moduleFixture.get<DeviceService>(DeviceService);
    resellerService = moduleFixture.get<ResellerService>(ResellerService);

    authClient = moduleFixture.get('AUTH_CLIENT');

    const mocked = await mockUser(authClient, true);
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
      bu: 'pal',
    });
  });

  afterEach(async () => {
    await authClient.deleteUser({ userId: user.id });
    await app.close();
    await mongod.stop();
  });

  it(`device stock state update`, async () => {
    // 入库
    const inboundResp = await request(app.getHttpServer())
      .post(`/devices/${device.id}/@inbound`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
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
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .set('Accept', 'application/json')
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

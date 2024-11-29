import { faker } from '@faker-js/faker';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';

import { CreateStockTxnDto } from './dto/create-stock-txn.dto';
import {
  StockTxn,
  StockTxnMethod,
  StockTxnSchema,
  StockTxnStatus,
  StockTxnType,
} from './entities/stock-txn.entity';
import { StockTxnService } from './stock-txn.service';

const mockStockTxn = (uid: string): CreateStockTxnDto => ({
  method: StockTxnMethod.DIRECT,
  type: StockTxnType.INBOUND,
  operateIp: faker.internet.ip(),
  uid,
  total: faker.number.int(),
  success: faker.number.int(),
  status: StockTxnStatus.COMPLETED,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-stock-txn-test`;

describe('StockTxnService', () => {
  let stockTxnService: StockTxnService;
  let mongoConnection: Connection;
  let stockTxnModel: Model<StockTxn>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    stockTxnModel = mongoConnection.model<StockTxn>(
      StockTxn.name,
      StockTxnSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockTxnService,
        {
          provide: getModelToken(StockTxn.name),
          useValue: stockTxnModel,
        },
      ],
    }).compile();

    stockTxnService = module.get<StockTxnService>(StockTxnService);
  });

  afterAll(async () => {
    // drop the database
    await mongoConnection.db.dropDatabase();
    await mongoConnection.close();
  });

  afterEach(async () => {
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  it('should be defined', () => {
    expect(stockTxnService).toBeDefined();
  });

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe('createStockTxn', () => {
    it('should create a StockTxn', async () => {
      const toBeCreated = mockStockTxn('StockTxn-uid-1');
      const StockTxn = await stockTxnService.create(toBeCreated);
      expect(StockTxn).toBeDefined();
      expect(StockTxn).toMatchObject(toBeCreated);
    });
  });

  describe('listStockTxn', () => {
    it('should list StockTxn', async () => {
      await stockTxnService.create(mockStockTxn('StockTxn-uid-1'));
      await stockTxnService.create(mockStockTxn('StockTxn-uid-2'));
      await stockTxnService.create(mockStockTxn('StockTxn-uid-3'));
      const StockTxns = await stockTxnService.list({});
      expect(StockTxns).toBeDefined();
      expect(StockTxns).toHaveLength(3);
    });
  });

  describe('countStockTxn', () => {
    it('should count StockTxn', async () => {
      await stockTxnService.create(mockStockTxn('StockTxn-uid-1'));
      await stockTxnService.create(mockStockTxn('StockTxn-uid-2'));
      await stockTxnService.create(mockStockTxn('StockTxn-uid-3'));
      const count = await stockTxnService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe('getStockTxn', () => {
    it('should get a StockTxn', async () => {
      const toBeCreated = mockStockTxn('StockTxn-uid-1');
      const StockTxn = await stockTxnService.create(toBeCreated);
      const found = await stockTxnService.get(StockTxn.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });
});

import { faker } from "@faker-js/faker";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  StockTxn,
  StockTxnMethod,
  StockTxnSchema,
  StockTxnService,
  StockTxnStatus,
  StockTxnType,
} from "src/stock-txn";

import { CreateResellerDto } from "./dto/create-reseller.dto";
import { Reseller, ResellerSchema } from "./entities/reseller.entity";
import { ResellerService } from "./reseller.service";

const mockReseller = (name: string): CreateResellerDto => ({
  name,
  bu: "pal",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-reseller-test`;

describe("ResellerService", () => {
  let resellerService: ResellerService;
  let stockTxnService: StockTxnService;
  let mongoConnection: Connection;
  let resellerModel: Model<Reseller>;
  let stockTxnModel: Model<StockTxn>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    await mongoConnection.db.dropDatabase();
    resellerModel = mongoConnection.model<Reseller>(
      Reseller.name,
      ResellerSchema,
    );

    stockTxnModel = mongoConnection.model<StockTxn>(
      StockTxn.name,
      StockTxnSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResellerService,
        {
          provide: getModelToken(Reseller.name),
          useValue: resellerModel,
        },
        StockTxnService,
        {
          provide: getModelToken(StockTxn.name),
          useValue: stockTxnModel,
        },
      ],
    }).compile();

    resellerService = module.get<ResellerService>(ResellerService);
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

  it("should be defined", () => {
    expect(resellerService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createReseller", () => {
    it("should create a reseller", async () => {
      const toBeCreated = mockReseller("reseller-name-1");
      const reseller = await resellerService.create(toBeCreated);
      expect(reseller).toBeDefined();
      expect(reseller).toMatchObject(toBeCreated);
    });

    it("should not create a reseller with duplicate name and bu", async () => {
      await resellerService.create({
        name: "name",
        bu: "bu",
      });
      await resellerService.create({
        name: "name1",
        bu: "bu",
      });
      await resellerService.create({
        name: "name1",
        bu: "bu1",
      });
      try {
        await resellerService.create({
          name: "name1",
          bu: "bu1",
        });
      } catch (e) {
        // code 11000对应DuplicateKey异常
        expect(e).toMatchObject({ code: 11000 });
      }
    });
  });

  describe("updateReseller", () => {
    it("should update a reseller", async () => {
      const toBeCreated = mockReseller("reseller-name-1");
      const reseller = await resellerService.create(toBeCreated);
      const updateDoc = { description: "updated description" };
      const updated = await resellerService.update(reseller.id, updateDoc);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("upsertReseller", () => {
    it("should create reseller when not exist name", async () => {
      const toBeCreated = mockReseller("reseller-name-1");
      const reseller = await resellerService.upsert(toBeCreated);
      expect(reseller).toBeDefined();
      expect(reseller).toMatchObject(toBeCreated);
    });

    it("should update reseller when exist", async () => {
      const reseller = await resellerService.create(
        mockReseller("reseller-name-1"),
      );
      const updateDto = { description: "upserted description" };
      const updated = await resellerService.upsert({
        ...reseller.toJSON(),
        ...updateDto,
      });
      expect(updated).toBeDefined();
      expect(updated.id).toBe(reseller.id);
      expect(updated).toMatchObject(updateDto);
    });
  });

  describe("listReseller", () => {
    it("should list reseller", async () => {
      await resellerService.create(mockReseller("reseller-name-1"));
      await resellerService.create(mockReseller("reseller-name-2"));
      await resellerService.create(mockReseller("reseller-name-3"));
      const resellers = await resellerService.list({});
      expect(resellers).toBeDefined();
      expect(resellers).toHaveLength(3);
    });
  });

  describe("countReseller", () => {
    it("should count reseller", async () => {
      await resellerService.create(mockReseller("reseller-name-1"));
      await resellerService.create(mockReseller("reseller-name-2"));
      await resellerService.create(mockReseller("reseller-name-3"));
      const count = await resellerService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getReseller", () => {
    it("should get a reseller", async () => {
      const toBeCreated = mockReseller("reseller-name-1");
      const reseller = await resellerService.create(toBeCreated);
      const found = await resellerService.get(reseller.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteReseller", () => {
    it("should delete a reseller", async () => {
      const toBeCreated = mockReseller("reseller-name-1");
      const reseller = await resellerService.create(toBeCreated);
      const deleted = await resellerService.delete(reseller.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });

  describe("updateStock", () => {
    it("should update a reseller stock state", async () => {
      const reseller = await resellerService.create(
        mockReseller("reseller-name-1"),
      );
      const stockTxn = await stockTxnService.create({
        method: StockTxnMethod.DIRECT,
        type: StockTxnType.OUTBOUND,
        operateIp: faker.internet.ip(),
        uid: "xxxx",
        total: faker.number.int(),
        success: faker.number.int(),
        status: StockTxnStatus.COMPLETED,
      });
      const tobeUpdated = {
        lastOutboundAt: dayjs().subtract(1, "D").toDate(),
        lastOutboundQty: faker.number.int({
          min: 1,
          max: 10,
        }),
        lastOutboundTxnId: stockTxn.id,
      };
      const updated = await resellerService.updateStock(
        reseller.id,
        tobeUpdated,
      );
      expect(updated).toBeDefined();
      expect(updated.lastOutboundAt.toISOString()).toBe(
        tobeUpdated.lastOutboundAt.toISOString(),
      );
      expect(updated.lastOutboundQty).toBe(tobeUpdated.lastOutboundQty);
      expect(updated.totalOutboundQty).toBe(tobeUpdated.lastOutboundQty);
      expect(updated.lastOutboundTxn.id).toBe(stockTxn.id);

      const tobeUpdated1 = {
        lastOutboundAt: dayjs().subtract(1, "D").toDate(),
        lastOutboundQty: faker.number.int({
          min: 1,
          max: 10,
        }),
        lastOutboundTxnId: stockTxn.id,
      };
      const updated1 = await resellerService.updateStock(
        reseller.id,
        tobeUpdated1,
      );
      expect(updated1).toBeDefined();
      expect(updated1.lastOutboundAt.toISOString()).toBe(
        tobeUpdated1.lastOutboundAt.toISOString(),
      );
      expect(updated1.lastOutboundQty).toBe(tobeUpdated1.lastOutboundQty);
      expect(updated1.totalOutboundQty).toBe(
        tobeUpdated.lastOutboundQty + tobeUpdated1.lastOutboundQty,
      );
      expect(updated1.lastOutboundTxn.id).toBe(stockTxn.id);
    });
  });
});

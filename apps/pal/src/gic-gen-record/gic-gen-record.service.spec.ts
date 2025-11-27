import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "dayjs";
import { times, uniq } from "lodash";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  GeneralCampaign,
  GeneralCampaignSchema,
  GeneralCampaignService,
} from "src/general-campaign";
import { GiftCard, GiftCardSchema, GiftCardService } from "src/gift-card";
import { Order, OrderSchema } from "src/order";
import { UserService } from "src/user";

import { CreateGicGenRecordDto } from "./dto/create-gic-gen-record.dto";
import {
  GicGenRecord,
  GicGenRecordSchema,
} from "./entities/gic-gen-record.entity";
import { GicGenRecordService } from "./gic-gen-record.service";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-dgc-gen-record-service-test`;

describe("GicGenRecordService", () => {
  let gicGenRecordService: GicGenRecordService;
  let generalCampaignService: GeneralCampaignService;
  let mongoConnection: Connection;
  let gicGenRecordModel: Model<GicGenRecord>;
  let generalCampaignModel: Model<GeneralCampaign>;
  let giftCardModel: Model<GiftCard>;
  let giftCardService: GiftCardService;
  let orderModel: Model<Order>;

  const mockGicGenRecord = (
    tags: string[],
    quantity: number,
  ): CreateGicGenRecordDto => ({
    generalCampaign: new ObjectId().toString(),
    tags,
    quantity,
    deviceMfrId: new ObjectId().toString(),
    deviceSellerId: new ObjectId().toString(),
    week: dayjs().format("YYYYMM"),
  });

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    gicGenRecordModel = mongoConnection.model<GicGenRecord>(
      GicGenRecord.name,
      GicGenRecordSchema,
    );
    generalCampaignModel = mongoConnection.model<GeneralCampaign>(
      GeneralCampaign.name,
      GeneralCampaignSchema,
    );

    giftCardModel = mongoConnection.model<GiftCard>(
      GiftCard.name,
      GiftCardSchema,
    );

    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GicGenRecordService,
        {
          provide: getModelToken(GicGenRecord.name),
          useValue: gicGenRecordModel,
        },
        GeneralCampaignService,
        {
          provide: getModelToken(GeneralCampaign.name),
          useValue: generalCampaignModel,
        },
        GiftCardService,
        {
          provide: getModelToken(GiftCard.name),
          useValue: giftCardModel,
        },
        { provide: getModelToken(Order.name), useValue: orderModel },
        UserService,
      ],
    }).compile();

    gicGenRecordService = module.get<GicGenRecordService>(GicGenRecordService);
    generalCampaignService = module.get<GeneralCampaignService>(
      GeneralCampaignService,
    );
    giftCardService = module.get<GiftCardService>(GiftCardService);
  });

  afterAll(async () => {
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
    expect(gicGenRecordService).toBeDefined();
    expect(generalCampaignService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createGicGenRecord", () => {
    it("should create a gic gen record", async () => {
      const toBeCreated = mockGicGenRecord(["tags1"], 10);
      const gicGenRecord = await gicGenRecordService.create(toBeCreated);

      const { generalCampaign, ...rest } = toBeCreated;
      expect(gicGenRecord).toMatchObject({
        ...rest,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });
  });

  describe("updateGicGenRecord", () => {
    it("should update a gic gen record", async () => {
      const toBeCreated = mockGicGenRecord(["tags1"], 10);
      const gicGenRecord = await gicGenRecordService.create(toBeCreated);
      const updateDoc = { tags: ["tags2"] };
      const updated = await gicGenRecordService.update(
        gicGenRecord.id,
        updateDoc,
      );
      expect(updated).toBeDefined();

      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listGicGenRecord", () => {
    it("should list gic gen records", async () => {
      await gicGenRecordService.create(mockGicGenRecord(["tags1"], 10));
      await gicGenRecordService.create(mockGicGenRecord(["tags2"], 10));
      await gicGenRecordService.create(mockGicGenRecord(["tags3"], 10));
      const gicGenRecords = await gicGenRecordService.list({});
      expect(gicGenRecords).toBeDefined();
      expect(gicGenRecords).toHaveLength(3);
    });
  });

  describe("countGicGenRecord", () => {
    it("should count gic gen records", async () => {
      await gicGenRecordService.create(mockGicGenRecord(["tags1"], 10));
      await gicGenRecordService.create(mockGicGenRecord(["tags2"], 10));
      await gicGenRecordService.create(mockGicGenRecord(["tags3"], 10));
      const count = await gicGenRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getGicGenRecord", () => {
    it("should get a gic gen record", async () => {
      const toBeCreated = mockGicGenRecord(["tags1"], 10);
      const gicGenRecord = await gicGenRecordService.create(toBeCreated);
      const found = await gicGenRecordService.get(gicGenRecord.id);
      expect(found).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;

      expect(found).toMatchObject({
        ...rest,
        generalCampaign: await gicGenRecordService.get(generalCampaign),
      });
    });
  });

  describe("deleteGicGenRecord", () => {
    it("should delete a gic gen record", async () => {
      const toBeCreated = mockGicGenRecord(["tags1"], 10);
      const gicGenRecord = await gicGenRecordService.create(toBeCreated);
      const deleted = await gicGenRecordService.delete(gicGenRecord.id);
      expect(deleted).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        generalCampaign: await gicGenRecordService.get(generalCampaign),
      });
    });
  });

  describe("updateGicStatus", () => {
    it("should batch update gift card active status", async () => {
      const toBeCreated = mockGicGenRecord(["tags1"], 3);
      const gicGenRecord = await gicGenRecordService.create(toBeCreated);
      const cardsBeforeUpdate = await Promise.all(
        times(10).map(async (num) =>
          giftCardService.createByGen({
            generalCampaign: toBeCreated.generalCampaign,
            tags: toBeCreated.tags,
            code: `GIC${num + 1}`,
            genRecordId: gicGenRecord.id,
            expireAt: new Date(),
            deviceMfrId: toBeCreated.deviceMfrId,
            deviceSellerId: toBeCreated.deviceSellerId,
            week: toBeCreated.week,
          }),
        ),
      );
      const statusBeforeUpdate = uniq(
        cardsBeforeUpdate.map((card) => card.isActive),
      );
      expect(statusBeforeUpdate).toMatchObject([true]);
      await gicGenRecordService.updateGicStatus(gicGenRecord.id, {
        isActive: false,
      });
      const cardsAfterUpdate = await giftCardService.list({
        genRecordId: gicGenRecord.id,
      });
      const statusAfterUpdate = uniq(
        cardsAfterUpdate.map((card) => card.isActive),
      );
      expect(statusAfterUpdate).toMatchObject([false]);
    });
  });
});

import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Campaign, CampaignSchema, CampaignService } from "src/campaign";
import { settings } from "src/config";

import { DgcGenRecordService } from "./dgc-gen-record.service";
import { CreateDgcGenRecordDto } from "./dto/create-dgc-gen-record.dto";
import {
  DgcGenRecord,
  DgcGenRecordSchema,
} from "./entities/dgc-gen-record.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-dgc-gen-record-service-test`;

describe("DgcGenRecordService", () => {
  let dgcGenRecordService: DgcGenRecordService;
  let campaignService: CampaignService;
  let mongoConnection: Connection;
  let dgcGenRecordModel: Model<DgcGenRecord>;
  let campaignModel: Model<Campaign>;

  const mockDgcGenRecord = (
    tags: string[],
    quantity: number,
  ): CreateDgcGenRecordDto => ({
    campaignId: new ObjectId().toString(),
    tags,
    quantity,
  });

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    dgcGenRecordModel = mongoConnection.model<DgcGenRecord>(
      DgcGenRecord.name,
      DgcGenRecordSchema,
    );
    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DgcGenRecordService,
        {
          provide: getModelToken(DgcGenRecord.name),
          useValue: dgcGenRecordModel,
        },
        CampaignService,
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
      ],
    }).compile();

    dgcGenRecordService = module.get<DgcGenRecordService>(DgcGenRecordService);
    campaignService = module.get<CampaignService>(CampaignService);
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
    expect(dgcGenRecordService).toBeDefined();
    expect(campaignService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDgcGenRecord", () => {
    it("should create a dgc gen record", async () => {
      const toBeCreated = mockDgcGenRecord(["tags1"], 10);
      const dgcGenRecord = await dgcGenRecordService.create(toBeCreated);

      const { campaignId, ...rest } = toBeCreated;

      expect(dgcGenRecord).toMatchObject({
        ...rest,
        campaign: await campaignService.get(campaignId),
      });
    });
  });

  describe("updateDgcGenRecord", () => {
    it("should update a dgc manufacture", async () => {
      const toBeCreated = mockDgcGenRecord(["tags1"], 10);
      const DgcGenRecord = await dgcGenRecordService.create(toBeCreated);
      const updateDoc = { tags: ["tags2"] };
      const updated = await dgcGenRecordService.update(
        DgcGenRecord.id,
        updateDoc,
      );
      expect(updated).toBeDefined();

      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listDgcGenRecord", () => {
    it("should list dgc manufacture", async () => {
      await dgcGenRecordService.create(mockDgcGenRecord(["tags1"], 10));
      await dgcGenRecordService.create(mockDgcGenRecord(["tags2"], 10));
      await dgcGenRecordService.create(mockDgcGenRecord(["tags3"], 10));
      const DgcGenRecords = await dgcGenRecordService.list({});
      expect(DgcGenRecords).toBeDefined();
      expect(DgcGenRecords).toHaveLength(3);
    });
  });

  describe("countDgcGenRecord", () => {
    it("should count dgc manufacture", async () => {
      await dgcGenRecordService.create(mockDgcGenRecord(["tags1"], 10));
      await dgcGenRecordService.create(mockDgcGenRecord(["tags2"], 10));
      await dgcGenRecordService.create(mockDgcGenRecord(["tags3"], 10));
      const count = await dgcGenRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDgcGenRecord", () => {
    it("should get a dgc manufacture", async () => {
      const toBeCreated = mockDgcGenRecord(["tags1"], 10);
      const DgcGenRecord = await dgcGenRecordService.create(toBeCreated);
      const found = await dgcGenRecordService.get(DgcGenRecord.id);
      expect(found).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;

      expect(found).toMatchObject({
        ...rest,
        campaign: await campaignService.get(campaignId),
      });
    });
  });

  describe("deleteDgcGenRecord", () => {
    it("should delete a dgc manufacture", async () => {
      const toBeCreated = mockDgcGenRecord(["tags1"], 10);
      const DgcGenRecord = await dgcGenRecordService.create(toBeCreated);
      const deleted = await dgcGenRecordService.delete(DgcGenRecord.id);
      expect(deleted).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        campaign: await campaignService.get(campaignId),
      });
    });
  });
});

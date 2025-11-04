import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CampaignService } from "./campaign.service";
import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { Campaign, CampaignSchema } from "./entities/campaign.entity";

const mockCampaign = (name: string): CreateCampaignDto => ({
  gtmLabels: ["label1", "label2"],
  expireAt: new Date(),
  quantity: 100,
  name,
  planId: new ObjectId().toString(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-campaign-test`;

describe("CampaignService", () => {
  let campaignService: CampaignService;
  let mongoConnection: Connection;
  let campaignModel: Model<Campaign>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignService,
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
      ],
    }).compile();

    campaignService = module.get<CampaignService>(CampaignService);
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

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  it("should be defined", () => {
    expect(campaignModel).toBeDefined();
  });

  describe("createCampaign", () => {
    it("should create a campaign", async () => {
      const toBeCreated = mockCampaign("促销-1");
      const campaign = await campaignService.create(toBeCreated);

      expect(campaign).toBeDefined();
      const { freePlan, ...rest } = campaign.toJSON();
      expect({
        ...rest,
        quantity: freePlan.quantity,
        planId: freePlan.id,
      }).toMatchObject(toBeCreated);
    });
  });

  describe("updateCampaign", () => {
    it("should update a campaign", async () => {
      const toBeCreated = mockCampaign("促销-1");
      const campaign = await campaignService.create(toBeCreated);
      const updateDoc = {
        gtmLabels: ["label3", "label4"],
        quantity: 200,
      };
      const updated = await campaignService.update(campaign.id, updateDoc);
      expect(updated).toBeDefined();
      const { freePlan, ...rest } = updated.toJSON();
      expect(updated).toMatchObject(rest);
      expect(freePlan.quantity).toBe(200);
      expect(freePlan.id).toBe(toBeCreated.planId);

      const newPlanId = new ObjectId().toString();
      const updated2 = await campaignService.update(campaign.id, {
        name: "test333",
        planId: newPlanId,
      });
      expect(updated2).toBeDefined();
      expect(updated2.name).toBe("test333");
      expect(updated2.freePlan.id).toBe(newPlanId);
    });
  });

  describe("listCampaign", () => {
    it("should list campaign", async () => {
      await campaignService.create(mockCampaign("促销-1"));
      await campaignService.create(mockCampaign("促销-2"));
      await campaignService.create(mockCampaign("促销-3"));
      const campaign = await campaignService.list({});
      expect(campaign).toBeDefined();
      expect(campaign).toHaveLength(3);
    });
  });

  describe("countCampaign", () => {
    it("should count campaign", async () => {
      await campaignService.create(mockCampaign("促销-1"));
      await campaignService.create(mockCampaign("促销-2"));
      await campaignService.create(mockCampaign("促销-3"));
      const count = await campaignService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getCampaign", () => {
    it("should get a campaign", async () => {
      const toBeCreated = mockCampaign("促销-1");
      const campaign = await campaignService.create(toBeCreated);
      const found = await campaignService.get(campaign.id);
      expect(found).toBeDefined();

      const { freePlan, ...rest } = found.toJSON();
      expect({
        ...rest,
        quantity: freePlan.quantity,
        planId: freePlan.id,
      }).toMatchObject(toBeCreated);
    });
  });

  describe("deleteCampaign", () => {
    it("should delete a campaign", async () => {
      const toBeCreated = mockCampaign("促销-1");
      const campaign = await campaignService.create(toBeCreated);
      const deleted = await campaignService.delete(campaign.id);
      expect(deleted).toBeDefined();
      const { freePlan, ...rest } = deleted.toJSON();
      expect({
        ...rest,
        quantity: freePlan.quantity,
        planId: freePlan.id,
      }).toMatchObject(toBeCreated);
    });
  });
});

import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateGeneralCampaignDto } from "./dto/create-general-campaign.dto";
import {
  GeneralCampaign,
  GeneralCampaignSchema,
} from "./entities/general-campaign.entity";
import { GeneralCampaignService } from "./general-campaign.service";

const mockGeneralCampaign = (name: string): CreateGeneralCampaignDto => ({
  gtmLabels: ["label1", "label2"],
  expireAt: new Date(),
  quantity: 100,
  name,
  planId: new ObjectId().toString(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-general-campaign-test`;

describe("GeneralCampaignService", () => {
  let generalCampaignService: GeneralCampaignService;
  let mongoConnection: Connection;
  let generalCampaignModel: Model<GeneralCampaign>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    generalCampaignModel = mongoConnection.model<GeneralCampaign>(
      GeneralCampaign.name,
      GeneralCampaignSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GeneralCampaignService,
        {
          provide: getModelToken(GeneralCampaign.name),
          useValue: generalCampaignModel,
        },
      ],
    }).compile();

    generalCampaignService = module.get<GeneralCampaignService>(
      GeneralCampaignService,
    );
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
    expect(generalCampaignModel).toBeDefined();
  });

  describe("createGeneralCampaign", () => {
    it("should create a general campaign", async () => {
      const toBeCreated = mockGeneralCampaign("促销-1");
      const generalCampaign = await generalCampaignService.create(toBeCreated);

      expect(generalCampaign).toBeDefined();
      const { freePlan, ...rest } = generalCampaign.toJSON();
      expect({
        ...rest,
        quantity: freePlan.quantity,
        planId: freePlan.id,
      }).toMatchObject(toBeCreated);
    });
  });

  describe("updateGeneralCampaign", () => {
    it("should update a general campaign", async () => {
      const toBeCreated = mockGeneralCampaign("促销-1");
      const campaign = await generalCampaignService.create(toBeCreated);
      const updateDoc = {
        gtmLabels: ["label3", "label4"],
        quantity: 200,
      };
      const updated = await generalCampaignService.update(
        campaign.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      const { freePlan, ...rest } = updated.toJSON();
      expect(updated).toMatchObject(rest);
      expect(freePlan.quantity).toBe(200);
      expect(freePlan.id).toBe(toBeCreated.planId);

      const newPlanId = new ObjectId().toString();
      const updated2 = await generalCampaignService.update(campaign.id, {
        name: "test333",
        planId: newPlanId,
      });
      expect(updated2).toBeDefined();
      expect(updated2.name).toBe("test333");
      expect(updated2.freePlan.id).toBe(newPlanId);
    });
  });

  describe("listGeneralCampaign", () => {
    it("should list general campaign", async () => {
      await generalCampaignService.create(mockGeneralCampaign("促销-1"));
      await generalCampaignService.create(mockGeneralCampaign("促销-2"));
      await generalCampaignService.create(mockGeneralCampaign("促销-3"));
      const campaign = await generalCampaignService.list({});
      expect(campaign).toBeDefined();
      expect(campaign).toHaveLength(3);
    });
  });

  describe("countGeneralCampaign", () => {
    it("should count general campaign", async () => {
      await generalCampaignService.create(mockGeneralCampaign("促销-1"));
      await generalCampaignService.create(mockGeneralCampaign("促销-2"));
      await generalCampaignService.create(mockGeneralCampaign("促销-3"));
      const count = await generalCampaignService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getGeneralCampaign", () => {
    it("should get a general campaign", async () => {
      const toBeCreated = mockGeneralCampaign("促销-1");
      const campaign = await generalCampaignService.create(toBeCreated);
      const found = await generalCampaignService.get(campaign.id);
      expect(found).toBeDefined();

      const { freePlan, ...rest } = found.toJSON();
      expect({
        ...rest,
        quantity: freePlan.quantity,
        planId: freePlan.id,
      }).toMatchObject(toBeCreated);
    });
  });

  describe("deleteGeneralCampaign", () => {
    it("should delete a general campaign", async () => {
      const toBeCreated = mockGeneralCampaign("促销-1");
      const campaign = await generalCampaignService.create(toBeCreated);
      const deleted = await generalCampaignService.delete(campaign.id);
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

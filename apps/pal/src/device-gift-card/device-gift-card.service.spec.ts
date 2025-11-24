import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { PreconditionFailedException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { Campaign, CampaignSchema, CampaignService } from "src/campaign";
import { settings } from "src/config";
import { Order, OrderSchema } from "src/order";
import { UserService } from "src/user";

import { DeviceGiftCardService } from "./device-gift-card.service";
import { CreateDeviceGiftCardDto } from "./dto/create-device-gift-card.dto";
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
} from "./entities/device-gift-card.entity";

const mockDeviceGiftCard = (): CreateDeviceGiftCardDto => ({
  campaignId: new ObjectId().toString(),
  code: "code",
  tags: ["tag1", "tag2"],
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-device-gift-card-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("DeviceGiftCardService", () => {
  let deviceGiftCardService: DeviceGiftCardService;
  let campaignService: CampaignService;
  let mongoConnection: Connection;
  let deviceGiftCardModel: Model<DeviceGiftCard>;
  let campaignModel: Model<Campaign>;
  let orderModel: Model<Order>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceGiftCardModel = mongoConnection.model<DeviceGiftCard>(
      DeviceGiftCard.name,
      DeviceGiftCardSchema,
    );

    campaignModel = mongoConnection.model<Campaign>(
      Campaign.name,
      CampaignSchema,
    );
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceGiftCardService,
        {
          provide: getModelToken(DeviceGiftCard.name),
          useValue: deviceGiftCardModel,
        },
        CampaignService,
        {
          provide: getModelToken(Campaign.name),
          useValue: campaignModel,
        },
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
        },
        UserService,
      ],
    }).compile();

    deviceGiftCardService = module.get<DeviceGiftCardService>(
      DeviceGiftCardService,
    );
    campaignService = module.get<CampaignService>(CampaignService);
    (getUser as jest.Mock).mockResolvedValue({
      data: {
        id: new ObjectId().toString(),
        ns: settings.init.namespace.key,
        scope: "scope",
      },
    });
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
    expect(deviceGiftCardModel).toBeDefined();
    expect(campaignModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDeviceGiftCard", () => {
    it("should create a deviceGiftCard", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );

      expect(deviceGiftCard).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(deviceGiftCard).toMatchObject({
        ...rest,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });
  });

  describe("updateDeviceGiftCard", () => {
    it("should update a deviceGiftCard by id", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const updateDoc = { tags: ["tag1"] };
      const updated = await deviceGiftCardService.update(
        deviceGiftCard.id,
        updateDoc,
      );

      expect(updated).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });
  });

  describe("updateDeviceGiftCardByIdOrCode", () => {
    it("should update a deviceGiftCard by id using searchCriteria", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const updateDoc = { tags: ["tag1"] };
      const updated = await deviceGiftCardService.updateByIdOrCode(
        deviceGiftCard.id,
        updateDoc,
      );

      expect(updated).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });

    it("should update a deviceGiftCard by code using searchCriteria", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const updateDoc = { tags: ["tag1"] };
      const updated = await deviceGiftCardService.updateByIdOrCode(
        `code:${deviceGiftCard.code}`,
        updateDoc,
      );

      expect(updated).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });

    it("should return null for invalid searchCriteria during update", async () => {
      const updateDoc = { tags: ["tag1"] };
      const updated = await deviceGiftCardService.updateByIdOrCode(
        "invalid",
        updateDoc,
      );
      expect(updated).toBeNull();
    });
  });

  describe("listDeviceGiftCard", () => {
    it("should list deviceGiftCard", async () => {
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code3",
        },
        new Date(),
      );
      const deviceGiftCard = await deviceGiftCardService.list({});
      expect(deviceGiftCard).toBeDefined();
      expect(deviceGiftCard).toHaveLength(3);
    });

    it("should list deviceGiftCard exclude deleted by default", async () => {
      const deviceGiftCard1 = await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code3",
        },
        new Date(),
      );

      let deviceGiftCards = await deviceGiftCardService.list({});
      expect(deviceGiftCards).toHaveLength(3);

      await deviceGiftCardService.deleteByIdOrCode(deviceGiftCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      deviceGiftCards = await deviceGiftCardService.list({});
      expect(deviceGiftCards).toHaveLength(2);
      deviceGiftCards = await deviceGiftCardService.list({ withDeleted: true });
      expect(deviceGiftCards).toHaveLength(3);
    });

    it("should list only deleted deviceGiftCard records", async () => {
      const deviceGiftCard1 = await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code3",
        },
        new Date(),
      );

      let deviceGiftCards = await deviceGiftCardService.list({});
      expect(deviceGiftCards).toHaveLength(3);

      await deviceGiftCardService.deleteByIdOrCode(deviceGiftCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      deviceGiftCards = await deviceGiftCardService.list({});
      expect(deviceGiftCards).toHaveLength(2);
      deviceGiftCards = await deviceGiftCardService.list({ onlyDeleted: true });
      expect(deviceGiftCards).toHaveLength(1);
    });
  });

  describe("countDeviceGiftCard", () => {
    it("should count deviceGiftCard", async () => {
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code3",
        },
        new Date(),
      );
      const count = await deviceGiftCardService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count deviceGiftCard exclude deleted by default", async () => {
      const deviceGiftCard1 = await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await deviceGiftCardService.create(
        {
          ...mockDeviceGiftCard(),
          code: "code3",
        },
        new Date(),
      );

      let count = await deviceGiftCardService.count({});
      expect(count).toBe(3);

      await deviceGiftCardService.deleteByIdOrCode(deviceGiftCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      count = await deviceGiftCardService.count({});
      expect(count).toBe(2);
      const countWithDeleted = await deviceGiftCardService.count({
        withDeleted: true,
      });
      expect(countWithDeleted).toBe(3);

      const countOnlyDeleted = await deviceGiftCardService.count({
        onlyDeleted: true,
      });
      expect(countOnlyDeleted).toBe(1);
    });
  });

  describe("getDeviceGiftCard", () => {
    it("should get a deviceGiftCard by id", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const found = await deviceGiftCardService.get(deviceGiftCard.id);
      expect(found).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(deviceGiftCard).toMatchObject({
        ...rest,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });

    it("should get a deviceGiftCard by code", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const found = await deviceGiftCardService.getByCode(deviceGiftCard.code);
      expect(found).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });
  });

  describe("getDeviceGiftCardByIdOrCode", () => {
    it("should get a deviceGiftCard by id using searchCriteria", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const found = await deviceGiftCardService.getByIdOrCode(
        deviceGiftCard.id,
      );
      expect(found).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });

    it("should get a deviceGiftCard by code using searchCriteria", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const found = await deviceGiftCardService.getByIdOrCode(
        `code:${deviceGiftCard.code}`,
      );
      expect(found).toBeDefined();

      const { campaignId, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        expireAt,
        campaign: await campaignService.get(campaignId),
      });
    });

    it("should return null for invalid searchCriteria", async () => {
      const found = await deviceGiftCardService.getByIdOrCode("invalid");
      expect(found).toBeNull();
    });
  });

  describe("deleteDeviceGiftCard", () => {
    it("should call delete and persist delete fields", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await deviceGiftCardService.delete(
        deviceGiftCard.id,
        deleteDto,
      );

      expect(deleted).toBeDefined();

      const found = await deviceGiftCardModel.findById(deviceGiftCard.id);
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeInstanceOf(Date);
      expect(typeof found?.deleteBy).toBe("string");
    });
  });

  describe("deleteDeviceGiftCardByIdOrCode", () => {
    it("should call deleteByIdOrCode by id and persist delete fields", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await deviceGiftCardService.deleteByIdOrCode(
        deviceGiftCard.id,
        deleteDto,
      );

      expect(deleted).toBeDefined();

      const found = await deviceGiftCardModel.findById(deviceGiftCard.id);
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeInstanceOf(Date);
      expect(typeof found?.deleteBy).toBe("string");
    });

    it("should call deleteByIdOrCode by code and persist delete fields", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await deviceGiftCardService.deleteByIdOrCode(
        `code:${deviceGiftCard.code}`,
        deleteDto,
      );

      expect(deleted).toBeDefined();

      const found = await deviceGiftCardModel.findOne({
        code: deviceGiftCard.code,
      });
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeInstanceOf(Date);
      expect(typeof found?.deleteBy).toBe("string");
    });

    it("should return null for invalid searchCriteria during delete", async () => {
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await deviceGiftCardService.deleteByIdOrCode(
        "invalid",
        deleteDto,
      );
      expect(deleted).toBeNull();
    });
  });

  describe("restoreDeviceGiftCardByIdOrCode", () => {
    it("should restore a deleted deviceGiftCard by id", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      await deviceGiftCardService.deleteByIdOrCode(deviceGiftCard.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const restored = await deviceGiftCardService.restoreByIdOrCode(
        deviceGiftCard.id,
      );
      expect(restored).toBeDefined();
      const found = await deviceGiftCardModel.findById(deviceGiftCard.id);
      expect(found?.deleteAt).toBeUndefined();
      expect(found?.deleteBy).toBeUndefined();
    });

    it("should restore a deleted deviceGiftCard by code", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );
      await deviceGiftCardService.deleteByIdOrCode(
        `code:${deviceGiftCard.code}`,
        {
          deleteAt: new Date(),
          deleteBy: new ObjectId().toString(),
        },
      );

      const restored = await deviceGiftCardService.restoreByIdOrCode(
        `code:${deviceGiftCard.code}`,
      );
      expect(restored).toBeDefined();
      const found = await deviceGiftCardModel.findById(deviceGiftCard.id);
      expect(found?.deleteAt).toBeUndefined();
      expect(found?.deleteBy).toBeUndefined();
    });

    it("should throw PreconditionFailedException when deviceGiftCard is not deleted", async () => {
      const toBeCreated = mockDeviceGiftCard();
      const expireAt = new Date();
      const deviceGiftCard = await deviceGiftCardService.create(
        toBeCreated,
        expireAt,
      );

      await expect(
        deviceGiftCardService.restoreByIdOrCode(deviceGiftCard.id),
      ).rejects.toThrow(PreconditionFailedException);
    });

    it("should return null for invalid searchCriteria during restore", async () => {
      const restored = await deviceGiftCardService.restoreByIdOrCode(
        "invalid",
      );
      expect(restored).toBeNull();
    });
  });
});

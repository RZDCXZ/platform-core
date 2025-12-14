import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { PreconditionFailedException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  GeneralCampaign,
  GeneralCampaignSchema,
  GeneralCampaignService,
} from "src/general-campaign";
import { GicGenRecordService } from "src/gic-gen-record";
import { Order, OrderSchema } from "src/order";
import { UserService } from "src/user";

import { CreateGiftCardDto } from "./dto/create-gift-card.dto";
import { GiftCard, GiftCardSchema } from "./entities/gift-card.entity";
import { GiftCardService } from "./gift-card.service";

const mockGiftCard = (): CreateGiftCardDto => ({
  generalCampaign: new ObjectId().toString(),
  code: "code",
  tags: ["tag1", "tag2"],
  deviceMfrId: new ObjectId().toString(),
  deviceSellerId: new ObjectId().toString(),
  week: "202530",
  isActive: true,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-gift-card-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("GiftCardService", () => {
  let giftCardService: GiftCardService;
  let generalCampaignService: GeneralCampaignService;
  let mongoConnection: Connection;
  let giftCardModel: Model<GiftCard>;
  let generalCampaignModel: Model<GeneralCampaign>;
  let orderModel: Model<Order>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    giftCardModel = mongoConnection.model<GiftCard>(
      GiftCard.name,
      GiftCardSchema,
    );

    generalCampaignModel = mongoConnection.model<GeneralCampaign>(
      GeneralCampaign.name,
      GeneralCampaignSchema,
    );
    orderModel = mongoConnection.model<Order>(Order.name, OrderSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GiftCardService,
        {
          provide: getModelToken(GiftCard.name),
          useValue: giftCardModel,
        },
        GeneralCampaignService,
        {
          provide: getModelToken(GeneralCampaign.name),
          useValue: generalCampaignModel,
        },
        {
          provide: getModelToken(Order.name),
          useValue: orderModel,
        },
        UserService,
        {
          provide: GicGenRecordService,
          useValue: {
            syncInactiveCount: jest.fn(),
          },
        },
      ],
    }).compile();

    giftCardService = module.get<GiftCardService>(GiftCardService);
    generalCampaignService = module.get<GeneralCampaignService>(
      GeneralCampaignService,
    );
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
    expect(giftCardModel).toBeDefined();
    expect(generalCampaignModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createGiftCard", () => {
    it("should create a gift card", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);

      expect(giftCard).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(giftCard).toMatchObject({
        ...rest,
        expireAt,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });
  });

  describe("updateGiftCardByIdOrCode", () => {
    it("should update a gift card by id using searchCriteria", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const updateDoc = { tags: ["tag1"] };
      const updated = await giftCardService.updateByIdOrCode(
        giftCard.id,
        updateDoc,
      );

      expect(updated).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        expireAt,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });

    it("should update a gift card by code using searchCriteria", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const updateDoc = { tags: ["tag1"] };
      const updated = await giftCardService.updateByIdOrCode(
        `code:${giftCard.code}`,
        updateDoc,
      );

      expect(updated).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(updated).toMatchObject({
        ...rest,
        ...updateDoc,
        expireAt,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });

    it("should return null for invalid searchCriteria during update", async () => {
      const updateDoc = { tags: ["tag1"] };
      const updated = await giftCardService.updateByIdOrCode(
        "invalid",
        updateDoc,
      );
      expect(updated).toBeNull();
    });
  });

  describe("listGiftCard", () => {
    it("should list gift card", async () => {
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code3",
        },
        new Date(),
      );
      const giftCard = await giftCardService.list({});
      expect(giftCard).toBeDefined();
      expect(giftCard).toHaveLength(3);
    });
  });

  describe("countGiftCard", () => {
    it("should count gift card", async () => {
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code1",
        },
        new Date(),
      );
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code2",
        },
        new Date(),
      );
      await giftCardService.create(
        {
          ...mockGiftCard(),
          code: "code3",
        },
        new Date(),
      );
      const count = await giftCardService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("geGiftCardByIdOrCode", () => {
    it("should get a gift card by id", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const found = await giftCardService.getByIdOrCode(giftCard.id);
      expect(found).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        expireAt,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });

    it("should get a gift card by code using searchCriteria", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const found = await giftCardService.getByIdOrCode(
        `code:${giftCard.code}`,
      );
      expect(found).toBeDefined();

      const { generalCampaign, ...rest } = toBeCreated;
      expect(found).toMatchObject({
        ...rest,
        expireAt,
        generalCampaign: await generalCampaignService.get(generalCampaign),
      });
    });

    it("should return null for invalid searchCriteria", async () => {
      const found = await giftCardService.getByIdOrCode("invalid");
      expect(found).toBeNull();
    });
  });

  describe("deleteGiftCard", () => {
    it("should delete a gift card by id", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await giftCardService.deleteByIdOrCode(
        giftCard.id,
        deleteDto,
      );

      expect(deleted).toBeDefined();
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBe(deleteDto.deleteBy);
    });

    it("should delete a gift card by code using searchCriteria", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await giftCardService.deleteByIdOrCode(
        `code:${giftCard.code}`,
        deleteDto,
      );

      expect(deleted).toBeDefined();
      expect(deleted?.deleteAt).toBeDefined();
      expect(deleted?.deleteBy).toBe(deleteDto.deleteBy);
    });
  });

  describe("restoreGiftCard", () => {
    it("should throw PreconditionFailedException when trying to restore non-deleted gift card", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);

      await expect(giftCardService.restore(giftCard.id)).rejects.toThrow(
        PreconditionFailedException,
      );
    });

    it("should restore gift card by id", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      await giftCardService.deleteByIdOrCode(giftCard.id, deleteDto);

      const restored = await giftCardService.restore(giftCard.id);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should restore gift card using searchCriteria", async () => {
      const toBeCreated = mockGiftCard();
      const expireAt = new Date();
      const giftCard = await giftCardService.create(toBeCreated, expireAt);
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      await giftCardService.deleteByIdOrCode(
        `code:${giftCard.code}`,
        deleteDto,
      );

      const restored = await giftCardService.restore(`code:${giftCard.code}`);
      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });
  });
});

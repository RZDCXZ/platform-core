import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  PreconditionFailedException,
} from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { AccessPolicyService } from "src/access-policy";
import { CharacterService } from "src/character";
import { settings } from "src/config";
import {
  DeviceLog,
  DeviceLogSchema,
} from "src/device-log/entities/device-log.entity";
import { Figurine, FigurineSchema, FigurineService } from "src/figurine";
import { CreateFigurineDto } from "src/figurine/dto/create-figurine.dto";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { MembershipService } from "src/membership";
import { UserFigurineToken } from "src/user-figurine-token";
import { VirtualDeviceService } from "src/virtual-device/virtual-device.service";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
import {
  FigurineCard,
  FigurineCardSchema,
} from "./entities/figurine-card.entity";
import { FigurineCardService } from "./figurine-card.service";

const mockFigurineCard = (
  figurineId: string,
  code: string,
): CreateFigurineCardDto => ({
  figurineId,
  code,
});
const mockFigurine = (characterId: string): CreateFigurineDto => ({
  characterId: characterId,
  figure: {
    image: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
    mp4: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
    gif: {
      mimeType: "mime_type",
      url: "http://localhost",
      settings: "settings",
    },
  },
});
const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-figurine-card-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));
describe("FigurineCardService", () => {
  let figurineCardService: FigurineCardService;
  let mongoConnection: Connection;
  let figurineCardModel: Model<FigurineCard>;
  let figurineModel: Model<Figurine>;
  let userFigurineTokenModel: Model<UserFigurineToken>;
  let deviceLogModel: Model<DeviceLog>;
  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    figurineCardModel = mongoConnection.model<FigurineCard>(
      FigurineCard.name,
      FigurineCardSchema,
    );
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );
    deviceLogModel = mongoConnection.model<DeviceLog>(
      DeviceLog.name,
      DeviceLogSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      imports: [],
      providers: [
        FigurineCardService,
        {
          provide: getModelToken(FigurineCard.name),
          useValue: figurineCardModel,
        },
        FigurineService,
        {
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
        },
        {
          provide: getModelToken(UserFigurineToken.name),
          useValue: userFigurineTokenModel,
        },
        {
          provide: getModelToken(DeviceLog.name),
          useValue: deviceLogModel,
        },
        {
          provide: CharacterService,
          useValue: {}, // 直接用 mock 替代
        },
        {
          provide: MembershipService,
          useValue: { get: jest.fn() },
        },
        {
          provide: GearCheckInRecordService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: VirtualDeviceService,
          useValue: {
            getByGearId: jest.fn(),
          },
        },
        {
          provide: AccessPolicyService,
          useValue: {},
        },
      ],
    }).compile();

    figurineCardService = module.get<FigurineCardService>(FigurineCardService);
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
    expect(figurineCardModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createFigurineCard", () => {
    it("should create a figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const toBeCreated = mockFigurineCard(figurine.id, "FIG001002003");
      const figurineCard = await figurineCardService.create(toBeCreated);

      expect(figurineCard).toBeDefined();
      const expected = {
        figurineId: figurineCard.figurine.id,
        code: figurineCard.code,
      };
      expect(expected).toMatchObject(toBeCreated);
    });

    it("should throw BadRequestException when code is invalid", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const toBeCreated = mockFigurineCard(figurine.id, "CODE001002003");
      await expect(figurineCardService.create(toBeCreated)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe("listFigurineCard", () => {
    it("should list figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002005"),
      );
      const figurineCards = await figurineCardService.list({});
      expect(figurineCards).toBeDefined();
      expect(figurineCards).toHaveLength(3);
    });

    it("should list figurineCard exclude deleted by default", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard1 = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002005"),
      );

      let figurineCards = await figurineCardService.list({});
      expect(figurineCards).toHaveLength(3);

      await figurineCardService.deleteByIdOrCode(figurineCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      figurineCards = await figurineCardService.list({});
      expect(figurineCards).toHaveLength(2);

      figurineCards = await figurineCardService.list({ withDeleted: true });
      expect(figurineCards).toHaveLength(3);
    });

    it("should list figurineCard only deleted", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard1 = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002005"),
      );

      let figurineCards = await figurineCardService.list({});
      expect(figurineCards).toHaveLength(3);

      await figurineCardService.deleteByIdOrCode(figurineCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      figurineCards = await figurineCardService.list({});
      expect(figurineCards).toHaveLength(2);

      figurineCards = await figurineCardService.list({ onlyDeleted: true });
      expect(figurineCards).toHaveLength(1);
      expect(figurineCards[0].id).toBe(figurineCard1.id);
    });
  });

  describe("countFigurineCard", () => {
    it("should count figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002005"),
      );
      const count = await figurineCardService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count figurineCard exclude deleted by default", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard1 = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002005"),
      );

      let count = await figurineCardService.count({});
      expect(count).toBe(3);

      await figurineCardService.deleteByIdOrCode(figurineCard1.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      count = await figurineCardService.count({});
      expect(count).toBe(2);
      const countWithDeleted = await figurineCardService.count({
        withDeleted: true,
      });
      expect(countWithDeleted).toBe(3);

      const countOnlyDeleted = await figurineCardService.count({
        onlyDeleted: true,
      });
      expect(countOnlyDeleted).toBe(1);
    });
  });

  describe("getFigurineCard", () => {
    it("should get a figurine by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      const found = await figurineCardService.getByIdOrCode(figurineCard.id);
      expect(found).toBeDefined();
      expect(found.id).toMatch(figurineCard.id);
    });
    it("should get a figurine by code", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      const found = await figurineCardService.getByIdOrCode(
        `code:${figurineCard.code}`,
      );
      expect(found).toBeDefined();
      expect(found.code).toMatch(figurineCard.code);
    });
  });

  describe("deleteFigurineCard", () => {
    it("should soft delete a figurineCard by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await figurineCardService.deleteByIdOrCode(
        figurineCard.id,
        deleteDto,
      );
      expect(deleted).toBeDefined();

      const found = await figurineCardModel.findById(figurineCard.id);
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeDefined();
      expect(found?.deleteBy).toBeDefined();
    });

    it("should soft delete a figurineCard by code", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await figurineCardService.deleteByIdOrCode(
        `code:${figurineCard.code}`,
        deleteDto,
      );
      expect(deleted).toBeDefined();

      const found = await figurineCardModel.findOne({
        code: figurineCard.code,
      });
      expect(found).toBeDefined();
      expect(found?.deleteAt).toBeDefined();
      expect(found?.deleteBy).toBeDefined();
    });

    it("should return null for invalid searchCriteria during delete", async () => {
      const deleteDto = {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      };
      const deleted = await figurineCardService.deleteByIdOrCode(
        "invalid",
        deleteDto,
      );
      expect(deleted).toBeNull();
    });
  });

  describe("restoreFigurineCardByIdOrCode", () => {
    it("should restore a figurineCard by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.deleteByIdOrCode(figurineCard.id, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const restored = await figurineCardService.restoreByIdOrCode(
        figurineCard.id,
      );

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should restore a figurineCard by code", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.deleteByIdOrCode(`code:${figurineCard.code}`, {
        deleteAt: new Date(),
        deleteBy: new ObjectId().toString(),
      });

      const restored = await figurineCardService.restoreByIdOrCode(
        `code:${figurineCard.code}`,
      );

      expect(restored).toBeDefined();
      expect(restored?.deleteAt).toBeUndefined();
      expect(restored?.deleteBy).toBeUndefined();
    });

    it("should throw PreconditionFailedException when figurineCard is not deleted", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        mockFigurineCard(figurine.id, "FIG001002003"),
      );

      await expect(
        figurineCardService.restoreByIdOrCode(figurineCard.id),
      ).rejects.toThrow(PreconditionFailedException);
    });

    it("should return null for invalid searchCriteria during restore", async () => {
      const restored = await figurineCardService.restoreByIdOrCode("invalid");
      expect(restored).toBeNull();
    });
  });
});

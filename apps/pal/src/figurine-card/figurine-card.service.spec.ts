import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { BadRequestException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { CharacterService } from "src/character";
import { settings } from "src/config";
import {
  DeviceLog,
  DeviceLogSchema,
} from "src/device-log/entities/device-log.entity";
import { Figurine, FigurineSchema, FigurineService } from "src/figurine";
import { CreateFigurineDto } from "src/figurine/dto/create-figurine.dto";
import { MembershipService } from "src/membership";
import { UserFigurineToken } from "src/user-figurine-token";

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
      const figurineCard = await figurineCardService.create(
        new ObjectId().toString(),
        toBeCreated,
      );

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
      await expect(
        figurineCardService.create(new ObjectId().toString(), toBeCreated),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("listFigurineCard", () => {
    it("should list figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002005"),
      );
      const figurineCards = await figurineCardService.list({});
      expect(figurineCards).toBeDefined();
      expect(figurineCards).toHaveLength(3);
    });
  });

  describe("countFigurineCard", () => {
    it("should count figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002005"),
      );
      const count = await figurineCardService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getFigurineCard", () => {
    it("should get a figurine by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        new ObjectId().toString(),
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
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      const found = await figurineCardService.getByIdOrCode(figurineCard.code);
      expect(found).toBeDefined();
      expect(found.code).toMatch(figurineCard.code);
    });
  });

  describe("deleteFigurineCard", () => {
    it("should delete a figurine by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002003"),
      );
      const deleted = await figurineCardService.deleteByIdOrCode(
        figurineCard.id,
      );
      expect(deleted.id).toBe(figurineCard.id);
      const found = await figurineModel.findById(figurineCard.id);
      expect(found).toBeNull();
    });
    it("should delete a figurine by code", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const figurineCard = await figurineCardService.create(
        new ObjectId().toString(),
        mockFigurineCard(figurine.id, "FIG001002004"),
      );
      const deleted = await figurineCardService.deleteByIdOrCode(
        figurineCard.code,
      );
      expect(deleted.id).toBe(figurineCard.id);
      const found = await figurineModel.findById(figurineCard.id);
      expect(found).toBeNull();
    });
  });
});

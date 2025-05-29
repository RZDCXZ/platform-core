import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import { getQueueToken } from "@nestjs/bull";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { CharacterService } from "src/character";
import { settings } from "src/config";
import { JOB_FIGURINE_CARD_GEN_RECORD } from "src/config/constants";
import { Figurine, FigurineSchema, FigurineService } from "src/figurine";
import { CreateFigurineDto } from "src/figurine/dto/create-figurine.dto";

import { CreateFigurineCardGenRecordDto } from "./dto/create-figurine-card-gen-record.dto";
import {
  FigurineCardGenRecord,
  FigurineCardGenRecordSchema,
} from "./entities/figurine-card-gen-record.entity";
import { FigurineCardGenRecordService } from "./figurine-card-gen-record.service";

const mockFigurineCardGenRecord = (
  figurineId: string,
  quantity: number,
): CreateFigurineCardGenRecordDto => ({
  figurineId,
  quantity,
  description: "some description",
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
const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-figurine-card-gen-recored-service-test`;
jest.mock("@haivivi/auth-sdk-ts-fetch", () => ({
  getUser: jest.fn(),
}));

describe("FigurineCardGenRecordService", () => {
  let figurineCardGenRecordService: FigurineCardGenRecordService;
  let mongoConnection: Connection;
  let FigurineCardGenRecordModel: Model<FigurineCardGenRecord>;
  let figurineModel: Model<Figurine>;
  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    FigurineCardGenRecordModel = mongoConnection.model<FigurineCardGenRecord>(
      FigurineCardGenRecord.name,
      FigurineCardGenRecordSchema,
    );
    figurineModel = mongoConnection.model<Figurine>(
      Figurine.name,
      FigurineSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      imports: [],
      providers: [
        FigurineCardGenRecordService,
        {
          provide: getModelToken(FigurineCardGenRecord.name),
          useValue: FigurineCardGenRecordModel,
        },
        FigurineService,
        {
          provide: getModelToken(Figurine.name),
          useValue: figurineModel,
        },
        {
          provide: CharacterService,
          useValue: {},
        },
        {
          provide: getQueueToken(JOB_FIGURINE_CARD_GEN_RECORD),
          useValue: { add: jest.fn() },
        },
      ],
    }).compile();

    figurineCardGenRecordService = module.get<FigurineCardGenRecordService>(
      FigurineCardGenRecordService,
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
    expect(FigurineCardGenRecordModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createFigurineCardGenRecord", () => {
    it("should create a figurine card gen record", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const toBeCreated = mockFigurineCardGenRecord(figurine.id, 1);
      const figurineCardGenRecord = await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        toBeCreated,
      );
      expect(figurineCardGenRecord).toBeDefined();
      const expected = {
        figurineId: figurineCardGenRecord.figurine.id,
        quantity: figurineCardGenRecord.quantity,
        description: figurineCardGenRecord.description,
      };
      expect(expected).toMatchObject(toBeCreated);
    });
  });

  describe("listFigurineCardGenRecord", () => {
    it("should list figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      const FigurineCardGenRecords = await figurineCardGenRecordService.list(
        {},
      );
      expect(FigurineCardGenRecords).toBeDefined();
      expect(FigurineCardGenRecords).toHaveLength(3);
    });
  });

  describe("countFigurineCardGenRecord", () => {
    it("should count figurine", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      const count = await figurineCardGenRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getFigurineCardGenRecord", () => {
    it("should get a FigurineCardGenRecord by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const FigurineCardGenRecord = await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      const found = await figurineCardGenRecordService.get(
        FigurineCardGenRecord.id,
      );
      expect(found).toBeDefined();
      expect(found.id).toMatch(FigurineCardGenRecord.id);
    });
  });

  describe("deleteFigurineCardGenRecord", () => {
    it("should delete a FigurineCardGenRecord by id", async () => {
      const figurine = await figurineModel.create(
        mockFigurine(new ObjectId().toString()),
      );
      const FigurineCardGenRecord = await figurineCardGenRecordService.create(
        new ObjectId().toString(),
        mockFigurineCardGenRecord(figurine.id, 1),
      );
      const deleted = await figurineCardGenRecordService.delete(
        FigurineCardGenRecord.id,
      );
      expect(deleted.id).toBe(FigurineCardGenRecord.id);
      const found = await figurineModel.findById(FigurineCardGenRecord.id);
      expect(found).toBeNull();
    });
  });
});

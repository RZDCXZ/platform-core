import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateSeriesDto } from "./dto/create-series.dto";
import { Series, SeriesSchema } from "./entities/series.entity";
import { SeriesService } from "./series.service";

const mockSeries = (seriesCode: number): CreateSeriesDto => ({
  seriesCode,
  depot: "test",
  firmwareMin: new ObjectId().toString(),
  firmwareEdge: new ObjectId().toString(),
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-series-test`;

describe("SeriesService", () => {
  let seriesService: SeriesService;
  let mongoConnection: Connection;
  let seriesModel: Model<Series>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    seriesModel = mongoConnection.model<Series>(Series.name, SeriesSchema);

    // 等待索引建立
    await seriesModel.syncIndexes();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: getModelToken(Series.name), useValue: seriesModel },
        SeriesService,
      ],
    }).compile();
    await module.init();

    seriesService = module.get<SeriesService>(SeriesService);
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
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(seriesModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createSeries", () => {
    it("should create series", async () => {
      const toBeCreated = mockSeries(0);
      const series = await seriesService.create(toBeCreated);
      expect(series).toBeDefined();
    });

    it("should throw error", async () => {
      const toBeCreated = mockSeries(0);
      const series = await seriesService.create(toBeCreated);
      expect(series).toBeDefined();

      await expect(seriesService.create(toBeCreated)).rejects.toThrow(/E11000/);
    });
  });

  describe("updateSeries", () => {
    it("should update series", async () => {
      const toBeCreated = mockSeries(0);
      const beforeUpdate = await seriesService.create(toBeCreated);
      expect(beforeUpdate).toBeDefined();

      const updated = await seriesService.update(beforeUpdate.id, {
        seriesCode: 1,
      });
      expect(updated).toBeDefined();
      expect(updated.seriesCode).toEqual(1);
    });
  });

  describe("listSeries", () => {
    it("should list series", async () => {
      await seriesService.create(mockSeries(0));
      await seriesService.create(mockSeries(1));
      await seriesService.create(mockSeries(2));
      const seriesList = await seriesService.list({});
      expect(seriesList).toBeDefined();
      expect(seriesList).toHaveLength(3);
    });
  });

  describe("countSeries", () => {
    it("should count series", async () => {
      await seriesService.create(mockSeries(0));
      await seriesService.create(mockSeries(1));
      await seriesService.create(mockSeries(2));
      const count = await seriesService.count({});
      expect(count).toEqual(3);
    });
  });

  describe("getSeries", () => {
    it("should return series", async () => {
      const toBeCreated = mockSeries(0);
      const series = await seriesService.create(toBeCreated);
      const found = await seriesService.getIdOrCode(series.id);
      expect(found).toBeDefined();
    });
  });

  describe("deleteSeries", () => {
    it("should delete series", async () => {
      const toBeCreated = mockSeries(0);
      const series = await seriesService.create(toBeCreated);
      const deleted = await seriesService.delete(series.id);
      expect(deleted).toBeDefined();
      const seriesList = await seriesService.list({});
      expect(seriesList).toHaveLength(0);
    });
  });
});

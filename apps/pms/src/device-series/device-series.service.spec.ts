import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Counter, CounterSchema, CounterService } from "src/counter";

import { DeviceSeriesService } from "./device-series.service";
import { CreateDeviceSeriesDto } from "./dto/create-device-series.dto";
import {
  DeviceSeries,
  DeviceSeriesSchema,
} from "./entities/device-series.entity";

const mockDeviceSeries = (
  seriesName: string,
  bu: string = "Test device series business unit",
): CreateDeviceSeriesDto => ({
  seriesName,
  bu,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-device-series-test`;

describe("DeviceSeriesService", () => {
  let deviceSeriesService: DeviceSeriesService;
  let mongoConnection: Connection;
  let deviceSeriesModel: Model<DeviceSeries>;
  let counterModel: Model<Counter>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    await mongoConnection.db.dropDatabase();
    deviceSeriesModel = mongoConnection.model<DeviceSeries>(
      DeviceSeries.name,
      DeviceSeriesSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceSeriesService,
        {
          provide: getModelToken(DeviceSeries.name),
          useValue: deviceSeriesModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
      ],
    }).compile();

    deviceSeriesService = module.get<DeviceSeriesService>(DeviceSeriesService);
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
    expect(deviceSeriesService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDeviceSeries", () => {
    it("should create a device series", async () => {
      const toBeCreated = mockDeviceSeries("series-name-1");
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      expect(deviceSeries).toBeDefined();
      expect(deviceSeries).toMatchObject(toBeCreated);
    });

    it("should create a device seller with increment mfrNo", async () => {
      for (let i = 1; i <= 30; i++) {
        await deviceSeriesService.create(
          mockDeviceSeries(`series-name-${i}`, `bu-${i}`),
        );
      }
      const deviceSeries = await deviceSeriesService.create(
        mockDeviceSeries("series-name-31", "bu-31"),
      );
      expect(deviceSeries.seriesNo).toBe(31);
    });
  });

  describe("updateDeviceSeries", () => {
    it("should update a device series", async () => {
      const toBeCreated = mockDeviceSeries("series-name-1");
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const updateDoc = { seriesName: "updated series name" };
      const updated = await deviceSeriesService.update(
        deviceSeries.id,
        updateDoc,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listDeviceSeries", () => {
    it("should list device series", async () => {
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-1", "bu-1"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-2", "bu-2"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-3", "bu-3"),
      );
      const deviceSeriess = await deviceSeriesService.list({});
      expect(deviceSeriess).toBeDefined();
      expect(deviceSeriess).toHaveLength(3);
    });
  });

  describe("countDeviceSeries", () => {
    it("should count device series", async () => {
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-1", "bu-1"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-2", "bu-2"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-3", "bu-3"),
      );
      const count = await deviceSeriesService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });

    it("should count device series by series no", async () => {
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-1", "bu-1"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-2", "bu-2"),
      );
      await deviceSeriesService.create(
        mockDeviceSeries("series-name-3", "bu-3"),
      );
      expect(await deviceSeriesService.count({ seriesNo: [1, 3] })).toBe(2);
    });
  });

  describe("getDeviceSeries", () => {
    it("should get a device series", async () => {
      const toBeCreated = mockDeviceSeries("series-name-1", "bu-1");
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const found = await deviceSeriesService.get(deviceSeries.id);
      expect(found).toBeDefined();
      expect(found).toMatchObject(toBeCreated);
    });
  });

  describe("deleteDeviceSeries", () => {
    it("should delete a device series", async () => {
      const toBeCreated = mockDeviceSeries("series-name-1", "bu-1");
      const deviceSeries = await deviceSeriesService.create(toBeCreated);
      const deleted = await deviceSeriesService.delete(deviceSeries.id);
      expect(deleted).toBeDefined();
      expect(deleted).toMatchObject(toBeCreated);
    });
  });
});

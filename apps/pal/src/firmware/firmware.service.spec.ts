import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";

import { CreateFirmwareDto } from "./dto/create-firmware.dto";
import { Firmware, FirmwareSchema } from "./entities/firmware.entity";
import { FirmwareService } from "./firmware.service";

const mockFirmware = (depot: string): CreateFirmwareDto => ({
  depot,
  version: "296_zh",
  description: "test",
  imageMD5: "d41d8cd98f00b204e9800998ecf8427e",
  dataFileMD5: "d41d8cd98f00b204e9800998ecf8427e",
  imageUrl: "http://localhost",
  dataFileUrl: "http://localhost",
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pal-firmware-test`;

describe("FirmwareService", () => {
  let firmwareService: FirmwareService;
  let mongoConnection: Connection;
  let firmwareModel: Model<Firmware>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    firmwareModel = mongoConnection.model<Firmware>(
      Firmware.name,
      FirmwareSchema,
    );

    // 等待索引建立
    await firmwareModel.syncIndexes();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: getModelToken(Firmware.name), useValue: firmwareModel },
        FirmwareService,
      ],
    }).compile();
    await module.init();

    firmwareService = module.get<FirmwareService>(FirmwareService);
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
    expect(firmwareModel).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createFirmware", () => {
    it("should create firmware", async () => {
      const toBeCreated = mockFirmware("depot-1");
      const firmware = await firmwareService.create(toBeCreated);
      expect(firmware).toBeDefined();
    });

    it("should throw error", async () => {
      const toBeCreated = mockFirmware("depot-1");
      const firmware = await firmwareService.create(toBeCreated);
      expect(firmware).toBeDefined();

      await expect(firmwareService.create(toBeCreated)).rejects.toThrow(
        /E11000/,
      );
    });
  });

  describe("updateFirmware", () => {
    it("should update firmware", async () => {
      const toBeCreated = mockFirmware("depot-1");
      const beforeUpdate = await firmwareService.create(toBeCreated);
      expect(beforeUpdate).toBeDefined();

      const updated = await firmwareService.update(beforeUpdate.id, {
        depot: "depot-2",
      });
      expect(updated).toBeDefined();
      expect(updated.depot).toEqual("depot-2");
    });
  });

  describe("listFirmwares", () => {
    it("should list firmwares", async () => {
      await firmwareService.create(mockFirmware("depot-1"));
      await firmwareService.create(mockFirmware("depot-2"));
      await firmwareService.create(mockFirmware("depot-3"));
      const firmwares = await firmwareService.list({});
      expect(firmwares).toBeDefined();
      expect(firmwares).toHaveLength(3);
    });
  });

  describe("countFirmwares", () => {
    it("should count firmwares", async () => {
      await firmwareService.create(mockFirmware("depot-1"));
      await firmwareService.create(mockFirmware("depot-2"));
      await firmwareService.create(mockFirmware("depot-3"));
      const count = await firmwareService.count({});
      expect(count).toEqual(3);
    });
  });

  describe("getFirmware", () => {
    it("should return firmware", async () => {
      const toBeCreated = mockFirmware("depot-1");
      const firmware = await firmwareService.create(toBeCreated);
      const found = await firmwareService.get(firmware.id);
      expect(found).toBeDefined();
    });
  });

  describe("deleteFirmware", () => {
    it("should delete firmware", async () => {
      const toBeCreated = mockFirmware("depot-1");
      const firmware = await firmwareService.create(toBeCreated);
      const deleted = await firmwareService.delete(firmware.id);
      expect(deleted).toBeDefined();
      const firmwares = await firmwareService.list({});
      expect(firmwares).toHaveLength(0);
    });
  });
});

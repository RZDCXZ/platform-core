import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import { Counter, CounterSchema, CounterService } from "src/counter";
import {
  Device,
  DeviceSchema,
  DeviceStatus,
} from "src/device/entities/device.entity";
import { DeviceMfr, DeviceMfrSchema, DeviceMfrService } from "src/device-mfr";
import {
  DeviceSeller,
  DeviceSellerSchema,
  DeviceSellerService,
} from "src/device-seller";
import {
  DeviceSeries,
  DeviceSeriesSchema,
  DeviceSeriesService,
} from "src/device-series";

import { DeviceGenRecordService } from "./device-gen-record.service";
import { CreateDeviceGenRecordDto } from "./dto/create-device-gen-record.dto";
import {
  DeviceGenRecord,
  DeviceGenRecordSchema,
} from "./entities/device-gen-record.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-device-gen-record-test`;

describe("DeviceGenRecordService", () => {
  let deviceGenRecordService: DeviceGenRecordService;
  let deviceMfrService: DeviceMfrService;
  let deviceSellerService: DeviceSellerService;
  let deviceSeriesService: DeviceSeriesService;
  let mongoConnection: Connection;
  let deviceGenRecordModel: Model<DeviceGenRecord>;
  let deviceMfrModel: Model<DeviceMfr>;
  let deviceSellerModel: Model<DeviceSeller>;
  let deviceSeriesModel: Model<DeviceSeries>;
  let deviceModel: Model<Device>;
  let counterModel: Model<Counter>;

  const mockDeviceGenRecord = (
    sku: string,
    quantity: number,
  ): CreateDeviceGenRecordDto => ({
    mfrId: new ObjectId().toString(),
    seriesId: new ObjectId().toString(),
    sellerId: new ObjectId().toString(),
    mfrWeek: dayjs().format("YYYYWW"),
    sku,
    quantity,
  });

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;

    deviceGenRecordModel = mongoConnection.model<DeviceGenRecord>(
      DeviceGenRecord.name,
      DeviceGenRecordSchema,
    );

    deviceSeriesModel = mongoConnection.model<DeviceSeries>(
      DeviceSeries.name,
      DeviceSeriesSchema,
    );
    deviceModel = mongoConnection.model<Device>(Device.name, DeviceSchema);
    deviceMfrModel = mongoConnection.model<DeviceMfr>(
      DeviceMfr.name,
      DeviceMfrSchema,
    );
    deviceSellerModel = mongoConnection.model<DeviceSeller>(
      DeviceSeller.name,
      DeviceSellerSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceGenRecordService,
        {
          provide: getModelToken(DeviceGenRecord.name),
          useValue: deviceGenRecordModel,
        },
        DeviceSeriesService,
        {
          provide: getModelToken(DeviceSeries.name),
          useValue: deviceSeriesModel,
        },
        DeviceMfrService,
        {
          provide: getModelToken(DeviceMfr.name),
          useValue: deviceMfrModel,
        },
        DeviceSellerService,
        {
          provide: getModelToken(DeviceSeller.name),
          useValue: deviceSellerModel,
        },
        CounterService,
        {
          provide: getModelToken(Counter.name),
          useValue: counterModel,
        },
        {
          provide: getModelToken(Device.name),
          useValue: deviceModel,
        },
      ],
    }).compile();

    deviceGenRecordService = module.get<DeviceGenRecordService>(
      DeviceGenRecordService,
    );
    deviceMfrService = module.get<DeviceMfrService>(DeviceMfrService);
    deviceSellerService = module.get<DeviceSellerService>(DeviceSellerService);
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
    expect(deviceGenRecordService).toBeDefined();
    expect(deviceMfrService).toBeDefined();
    expect(deviceSellerService).toBeDefined();
    expect(deviceSeriesService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDeviceGenRecord", () => {
    it("should create a device gen record", async () => {
      const toBeCreated = mockDeviceGenRecord("sku1", 10);
      const deviceGenRecord = await deviceGenRecordService.create(toBeCreated);

      const { seriesId, sellerId, mfrId, ...rest } = toBeCreated;

      expect(deviceGenRecord).toMatchObject({
        ...rest,
        series: await deviceSeriesService.get(seriesId),
        seller: await deviceSellerService.get(sellerId),
        mfr: await deviceMfrService.get(mfrId),
      });
    });
  });

  describe("updateDeviceGenRecord", () => {
    it("should update a device manufacture", async () => {
      const toBeCreated = mockDeviceGenRecord("sku1", 10);
      const DeviceGenRecord = await deviceGenRecordService.create(toBeCreated);
      const updateDoc = { sku: "new_sku" };
      const updated = await deviceGenRecordService.update(
        DeviceGenRecord.id,
        updateDoc,
      );
      expect(updated).toBeDefined();

      expect(updated).toMatchObject(updateDoc);
    });
  });

  describe("listDeviceGenRecord", () => {
    it("should list device manufacture", async () => {
      await deviceGenRecordService.create(mockDeviceGenRecord("sku1", 10));
      await deviceGenRecordService.create(mockDeviceGenRecord("sku2", 10));
      await deviceGenRecordService.create(mockDeviceGenRecord("sku3", 10));
      const DeviceGenRecords = await deviceGenRecordService.list({});
      expect(DeviceGenRecords).toBeDefined();
      expect(DeviceGenRecords).toHaveLength(3);
    });
  });

  describe("countDeviceGenRecord", () => {
    it("should count device manufacture", async () => {
      await deviceGenRecordService.create(mockDeviceGenRecord("sku1", 10));
      await deviceGenRecordService.create(mockDeviceGenRecord("sku2", 10));
      await deviceGenRecordService.create(mockDeviceGenRecord("sku3", 10));
      const count = await deviceGenRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDeviceGenRecord", () => {
    it("should get a device manufacture", async () => {
      const toBeCreated = mockDeviceGenRecord("sku1", 10);
      const DeviceGenRecord = await deviceGenRecordService.create(toBeCreated);
      const found = await deviceGenRecordService.get(DeviceGenRecord.id);
      expect(found).toBeDefined();

      const { seriesId, sellerId, mfrId, ...rest } = toBeCreated;

      expect(found).toMatchObject({
        ...rest,
        series: await deviceSeriesService.get(seriesId),
        seller: await deviceSellerService.get(sellerId),
        mfr: await deviceMfrService.get(mfrId),
      });
    });
  });

  describe("deleteDeviceGenRecord", () => {
    it("should delete a device manufacture", async () => {
      const toBeCreated = mockDeviceGenRecord("sku1", 10);
      const DeviceGenRecord = await deviceGenRecordService.create(toBeCreated);
      const deleted = await deviceGenRecordService.delete(DeviceGenRecord.id);
      expect(deleted).toBeDefined();
      const { seriesId, sellerId, mfrId, ...rest } = toBeCreated;
      expect(deleted).toMatchObject({
        ...rest,
        series: await deviceSeriesService.get(seriesId),
        seller: await deviceSellerService.get(sellerId),
        mfr: await deviceMfrService.get(mfrId),
      });
    });
  });

  describe("updateDeviceProvistion", () => {
    it("should update device status from UNSPECIFIED to WAITING", async () => {
      const genRecordId = "gen-record-123";

      // 创建一个设备
      const device = new deviceModel({
        name: "test-device",
        eid: "eid-provision-1",
        sn: "sn-provision-1",
        sku: "sku-provision-1",
        genRecordId,
        status: DeviceStatus.UNSPECIFIED,
      });
      await device.save();

      const result =
        await deviceGenRecordService.updateDeviceProvistion(genRecordId);

      expect(result).toBeDefined();
      expect(result.sn).toBe(device.sn);
      expect(result.eid).toBe(device.eid);

      // 验证设备状态已更新
      const updatedDevice = await deviceModel.findById(device.id);
      expect(updatedDevice.status).toBe(DeviceStatus.WAITING);
      expect(updatedDevice.statusUpdateAt).toBeDefined();
    });

    it("should return null when device not found", async () => {
      const result = await deviceGenRecordService.updateDeviceProvistion(
        "non-existent-gen-record",
      );
      expect(result).toBeNull();
    });

    it("should return null when device status is not UNSPECIFIED", async () => {
      const genRecordId = "gen-record-456";

      // 创建一个设备，状态为 WAITING (不是 UNSPECIFIED)
      const device = new deviceModel({
        name: "test-device-2",
        eid: "eid-provision-2",
        sn: "sn-provision-2",
        sku: "sku-provision-2",
        genRecordId,
        status: DeviceStatus.WAITING,
      });
      await device.save();

      const result =
        await deviceGenRecordService.updateDeviceProvistion(genRecordId);
      expect(result).toBeNull();
    });
  });
});

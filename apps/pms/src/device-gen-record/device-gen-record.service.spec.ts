import { faker } from "@faker-js/faker";
import {
  listResourcePolicy,
  ResourcePolicyListResult,
} from "@haivivi/portal-sdk-ts-fetch";
import { NotFoundException } from "@nestjs/common";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config/settings";
import { Counter, CounterSchema, CounterService } from "src/counter";
import {
  Device,
  DeviceSchema,
  DeviceStatus,
} from "src/device/entities/device.entity";
import { DeviceMfr, DeviceMfrSchema, DeviceMfrService } from "src/device-mfr";
import { CreateDeviceMfrDto } from "src/device-mfr/dto/create-device-mfr.dto";
import {
  DeviceSeller,
  DeviceSellerSchema,
  DeviceSellerService,
  LicenseType,
} from "src/device-seller";
import { CreateDeviceSellerDto } from "src/device-seller/dto/create-device-seller.dto";
import {
  DeviceSeries,
  DeviceSeriesSchema,
  DeviceSeriesService,
} from "src/device-series";
import { CreateDeviceSeriesDto } from "src/device-series/dto/create-device-series.dto";
import { dayjs } from "src/lib/dayjs";
import {
  MIITLicense,
  MIITLicenseSchema,
} from "src/miit-license/entities/miit-license.entity";

import { DeviceGenRecordService } from "./device-gen-record.service";
import { CreateDeviceGenRecordDto } from "./dto/create-device-gen-record.dto";
import {
  DeviceGenRecord,
  DeviceGenRecordSchema,
  DeviceGenRecordType,
} from "./entities/device-gen-record.entity";

jest.mock("@haivivi/portal-sdk-ts-fetch", () => ({
  ...jest.requireActual("@haivivi/portal-sdk-ts-fetch"),
  listResourcePolicy: jest.fn(),
}));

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
  let miitLicenseModel: Model<MIITLicense>;

  const mockDeviceGenRecord = (
    quantity: number,
    mfrId,
    seriesId,
    sellerId,
    sku,
  ): CreateDeviceGenRecordDto => ({
    mfrId,
    seriesId,
    sellerId,
    mfrWeek: dayjs().format("YYYYWW"),
    sku,
    quantity,
    type: DeviceGenRecordType.PRODUCTION,
  });
  const mockMfr = (): CreateDeviceMfrDto => ({
    mfrName: faker.string.alphanumeric(8),
  });
  const mockSeller = (): CreateDeviceSellerDto => ({
    sellerName: faker.string.alphanumeric(8),
    licenseType: [LicenseType.MIIT],
  });
  const mockSeries = (): CreateDeviceSeriesDto => ({
    seriesName: faker.string.alphanumeric(8),
    bu: faker.string.alphanumeric(6),
  });

  const mockListResourcePolicy = (
    seriesCreatedId,
    mfrCreatedId,
    sellerCreatedId,
  ) => {
    const scope = faker.string.nanoid();
    (listResourcePolicy as jest.Mock).mockResolvedValue({
      data: [
        {
          scope,
          resource: seriesCreatedId,
          title: faker.string.alphanumeric(6),
          displayName: faker.string.alphanumeric(6),
          displayOrder: 1,
          scopeLevel: "PARTNER",
          resourceType: "DEVICE_SERIES",
        },
        {
          scope,
          resource: mfrCreatedId,
          title: faker.string.alphanumeric(6),
          displayName: faker.string.alphanumeric(6),
          displayOrder: 1,
          scopeLevel: "PARTNER",
          resourceType: "DEVICE_MFR",
        },
        {
          scope,
          resource: sellerCreatedId,
          title: faker.string.alphanumeric(6),
          displayName: faker.string.alphanumeric(6),
          displayOrder: 1,
          scopeLevel: "PARTNER",
          resourceType: "DEVICE_SELLER",
        },
      ] as ResourcePolicyListResult[],
      request: null,
      response: null,
    });
  };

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
    miitLicenseModel = mongoConnection.model<MIITLicense>(
      MIITLicense.name,
      MIITLicenseSchema,
    );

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
        {
          provide: getModelToken(MIITLicense.name),
          useValue: miitLicenseModel,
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
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);

      mockListResourcePolicy(seriesCreated.id, mfrCreated.id, sellerCreated.id);
      const toBeCreated = await mockDeviceGenRecord(
        10,
        mfrCreated.id,
        seriesCreated.id,
        sellerCreated.id,
        "sku001",
      );
      const deviceGenRecord = await deviceGenRecordService.create(toBeCreated);

      const { seriesId, sellerId, mfrId, ...rest } = toBeCreated;
      const [seriesData, sellerData, mfrData] = await Promise.all([
        (await deviceSeriesService.get(seriesId)).toObject<DeviceSeries>(),
        (await deviceSellerService.get(sellerId)).toObject<DeviceSeller>(),
        (await deviceMfrService.get(mfrId)).toObject<DeviceMfr>(),
      ]);
      const deviceGenRecordObj = deviceGenRecord.toObject<DeviceGenRecord>();
      expect(deviceGenRecordObj).toMatchObject({
        mfrWeek: rest.mfrWeek,
        quantity: rest.quantity,
        sku: rest.sku,
        series: seriesData,
        seller: sellerData,
        mfr: mfrData,
      });
    });
  });

  describe("updateDeviceGenRecord", () => {
    it("should update a device manufacture", async () => {
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);
      mockListResourcePolicy(seriesCreated.id, mfrCreated.id, sellerCreated.id);
      const toBeCreated = await mockDeviceGenRecord(
        10,
        mfrCreated.id,
        seriesCreated.id,
        sellerCreated.id,
        "sku001",
      );
      const DeviceGenRecord = await deviceGenRecordService.create(toBeCreated);
      const updateDoc = { mfrWeek: "202103" };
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
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);

      mockListResourcePolicy(seriesCreated.id, mfrCreated.id, sellerCreated.id);
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku001",
        ),
      );
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku002",
        ),
      );
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku003",
        ),
      );
      const DeviceGenRecords = await deviceGenRecordService.list({});
      expect(DeviceGenRecords).toBeDefined();
      expect(DeviceGenRecords).toHaveLength(3);
    });
  });

  describe("countDeviceGenRecord", () => {
    it("should count device manufacture", async () => {
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);
      mockListResourcePolicy(seriesCreated.id, mfrCreated.id, sellerCreated.id);
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku001",
        ),
      );
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku002",
        ),
      );
      await deviceGenRecordService.create(
        mockDeviceGenRecord(
          10,
          mfrCreated.id,
          seriesCreated.id,
          sellerCreated.id,
          "sku003",
        ),
      );
      const count = await deviceGenRecordService.count({});
      expect(count).toBeDefined();
      expect(count).toBe(3);
    });
  });

  describe("getDeviceGenRecord", () => {
    it("should get a device manufacture", async () => {
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);
      mockListResourcePolicy(seriesCreated.id, mfrCreated.id, sellerCreated.id);
      const toBeCreated = await mockDeviceGenRecord(
        10,
        mfrCreated.id,
        seriesCreated.id,
        sellerCreated.id,
        "sku001",
      );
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
      const mfr = mockMfr();
      const mfrCreated = await deviceMfrService.create(mfr);
      const seller = mockSeller();
      const sellerCreated = await deviceSellerService.create(seller);
      const series = mockSeries();
      const seriesCreated = await deviceSeriesService.create(series);
      mockListResourcePolicy(
        seriesCreated.id,

        mfrCreated.id,
        sellerCreated.id,
      );
      const toBeCreated = await mockDeviceGenRecord(
        10,
        mfrCreated.id,
        seriesCreated.id,
        sellerCreated.id,
        "sku001",
      );
      const DeviceGenRecord = await deviceGenRecordService.create(toBeCreated);
      const deleted = await deviceGenRecordService.delete(DeviceGenRecord.id);
      expect(deleted).toBeDefined();
      const { seriesId, sellerId, mfrId, ...rest } = toBeCreated;
      expect(deleted.toObject()).toMatchObject({
        ...rest,
      });
    });
  });

  // Helper function to generate unique test data
  const generateUniqueTestData = (prefix: string) => {
    const timestamp = Date.now();
    return {
      sellerData: [
        {
          name: `渠道商-${prefix}-${timestamp}-1`,
          licenseType: [LicenseType.MIIT],
        },
        {
          name: `渠道商-${prefix}-${timestamp}-2`,
        },
      ],
      imeiNumbers: [
        `867322040${timestamp.toString().slice(-6)}1`,
        `867322040${timestamp.toString().slice(-6)}2`,
      ],
      deviceData: {
        name: `test-device-${prefix}-${timestamp}`,
        eid: `eid-${prefix}-${timestamp}`,
        sn: `sn-${prefix}-${timestamp}`,
        sku: `sku-${prefix}-${timestamp}`,
        series: new ObjectId().toString(),
      },
      licenses: [
        `LICENSE-${prefix}-${timestamp}-001`,
        `LICENSE-${prefix}-${timestamp}-002`,
      ],
    };
  };

  describe("updateDeviceProvision", () => {
    it("should provision device with IMEI numbers and return MIIT licenses", async () => {
      const testData = generateUniqueTestData("provision");
      const { sellerData, imeiNumbers, deviceData, licenses } = testData;
      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku1",
        quantity: 1,
      });

      const genRecordId = genRecord._id.toString();
      // Create actual MIIT license records in the database
      await miitLicenseModel.insertMany([
        {
          imei: imeiNumbers[0],
          licenseNumber: licenses[0],
        },
        {
          imei: imeiNumbers[1],
          licenseNumber: licenses[1],
        },
      ]);

      // 创建一个设备
      const device = new deviceModel({
        ...deviceData,
        genRecordId,
        status: DeviceStatus.UNSPECIFIED,
      });
      await device.save();

      const result = await deviceGenRecordService.provisionDevice(
        genRecordId,
        imeiNumbers,
      );

      expect(result).toBeDefined();
      expect(result.sn).toBe(device.sn);
      expect(result.eid).toBe(device.eid);
      expect(result.miitLicenses).toEqual(licenses);

      // 验证设备状态已更新并包含IMEI
      const updatedDevice = await deviceModel.findById(device.id);
      expect(updatedDevice.status).toBe(DeviceStatus.WAITING);
      expect(updatedDevice.imei).toEqual(imeiNumbers);
    });

    it("should return null when MIIT licenses not found for IMEI", async () => {
      const testData = generateUniqueTestData("miit-not-found");
      const { sellerData, deviceData } = testData;
      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku2",
        quantity: 1,
      });

      // 先创建设备
      const device = await deviceModel.create({
        genRecordId: genRecord._id,
        name: deviceData.name,
        sn: deviceData.sn,
        eid: deviceData.eid,
        series: deviceData.series,
        status: DeviceStatus.UNSPECIFIED,
      });

      // 不创建MIIT licenses，直接调用provision

      await expect(
        deviceGenRecordService.provisionDevice(
          genRecord._id.toString(),
          testData.imeiNumbers,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it("should return null when device not found", async () => {
      const testData = generateUniqueTestData("nonexistent");
      const { sellerData } = testData;
      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku3",
        quantity: 1,
      });

      // 创建MIIT licenses但不创建设备
      await miitLicenseModel.insertMany([
        {
          imei: testData.imeiNumbers[0],
          licenseNumber: testData.licenses[0],
        },
        {
          imei: testData.imeiNumbers[1],
          licenseNumber: testData.licenses[1],
        },
      ]);

      const result = await deviceGenRecordService.provisionDevice(
        genRecord._id.toString(),
        testData.imeiNumbers,
      );

      expect(result).toBeNull();
    });

    it("should return null when device status is not UNSPECIFIED", async () => {
      const testData = generateUniqueTestData("nonunspec");
      const { sellerData, imeiNumbers, deviceData, licenses } = testData;
      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku4",
        quantity: 1,
      });
      const genRecordId = genRecord._id.toString();

      // Create MIIT license record
      await miitLicenseModel.insertMany([
        {
          imei: imeiNumbers[0],
          licenseNumber: licenses[0],
        },
        {
          imei: imeiNumbers[1],
          licenseNumber: licenses[1],
        },
      ]);

      // 创建一个设备，状态为 WAITING (不是 UNSPECIFIED)
      const device = new deviceModel({
        ...deviceData,
        genRecordId,
        status: DeviceStatus.WAITING,
      });
      await device.save();

      const result = await deviceGenRecordService.provisionDevice(
        genRecordId,
        imeiNumbers,
      );

      expect(result).toBeNull();
    });

    it("should allow updating device IMEI when device already has IMEI (overwrites existing IMEI)", async () => {
      const testData = generateUniqueTestData("hasimei-v2");
      const { sellerData, deviceData } = testData;

      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku5",
        quantity: 1,
      });
      const genRecordId = genRecord._id.toString();

      // Generate unique IMEI numbers for this test
      const timestamp = Date.now();
      const existingImei = [
        `867322040${timestamp.toString().slice(-6)}1`,
        `867322040${timestamp.toString().slice(-6)}2`,
      ];
      const newImei = [
        `867322040${timestamp.toString().slice(-6)}3`,
        `867322040${timestamp.toString().slice(-6)}4`,
      ];

      // Create MIIT license records for both existing and new IMEI
      await miitLicenseModel.insertMany([
        {
          imei: existingImei[0],
          licenseNumber: `LICENSE-${timestamp}-001`,
        },
        {
          imei: existingImei[1],
          licenseNumber: `LICENSE-${timestamp}-002`,
        },
        {
          imei: newImei[0],
          licenseNumber: `LICENSE-${timestamp}-003`,
        },
        {
          imei: newImei[1],
          licenseNumber: `LICENSE-${timestamp}-004`,
        },
      ]);

      // 创建一个已经有IMEI的设备
      const device = new deviceModel({
        ...deviceData,
        genRecordId,
        status: DeviceStatus.UNSPECIFIED,
        imei: existingImei,
      });
      await device.save();

      // 尝试用不同的IMEI进行provision (应该成功，覆盖现有IMEI)
      const result1 = await deviceGenRecordService.provisionDevice(
        genRecordId,
        newImei,
      );
      expect(result1).toBeDefined();
      expect(result1.sn).toBe(device.sn);
      expect(result1.eid).toBe(device.eid);
      expect(result1.miitLicenses).toEqual([
        `LICENSE-${timestamp}-003`,
        `LICENSE-${timestamp}-004`,
      ]);

      // 验证设备的IMEI已更新
      const updatedDevice1 = await deviceModel.findById(device.id);
      expect(updatedDevice1.imei).toEqual(newImei);
      expect(updatedDevice1.status).toBe(DeviceStatus.WAITING);

      // 将设备状态重置为UNSPECIFIED以便再次测试
      await deviceModel.findByIdAndUpdate(device.id, {
        status: DeviceStatus.UNSPECIFIED,
      });

      // 尝试用不同的IMEI进行provision (应该成功，再次覆盖IMEI)
      const result2 = await deviceGenRecordService.provisionDevice(
        genRecordId,
        existingImei,
      );
      expect(result2).toBeDefined();
      expect(result2.sn).toBe(device.sn);
      expect(result2.eid).toBe(device.eid);
      expect(result2.miitLicenses).toEqual([
        `LICENSE-${timestamp}-001`,
        `LICENSE-${timestamp}-002`,
      ]);

      // 验证设备的IMEI已再次更新
      const updatedDevice2 = await deviceModel.findById(device.id);
      expect(updatedDevice2.imei).toEqual(existingImei);
      expect(updatedDevice2.status).toBe(DeviceStatus.WAITING);
    });

    it("should update device status from UNSPECIFIED to WAITING", async () => {
      const testData = generateUniqueTestData("status");
      const { sellerData, imeiNumbers, deviceData, licenses } = testData;

      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku6",
        quantity: 1,
      });
      const genRecordId = genRecord._id.toString();
      // Create MIIT license record
      await miitLicenseModel.insertMany([
        {
          imei: imeiNumbers[0],
          licenseNumber: licenses[0],
        },
      ]);

      // 创建一个设备
      const device = new deviceModel({
        ...deviceData,
        genRecordId,
        status: DeviceStatus.UNSPECIFIED,
      });
      await device.save();

      const result = await deviceGenRecordService.provisionDevice(genRecordId, [
        imeiNumbers[0],
      ]);

      expect(result).toBeDefined();
      expect(result.sn).toBe(device.sn);
      expect(result.eid).toBe(device.eid);
      expect(result.miitLicenses).toEqual([licenses[0]]);

      // 验证设备状态已更新
      const updatedDevice = await deviceModel.findById(device.id);
      expect(updatedDevice.status).toBe(DeviceStatus.WAITING);
      expect(updatedDevice.statusUpdateAt).toBeDefined();
      expect(updatedDevice.imei).toEqual([imeiNumbers[0]]);
    });

    it("should return null when device not found", async () => {
      const testData = generateUniqueTestData("nonexistent");
      const { deviceData, sellerData } = testData;
      // 1. 先创建真实的渠道商、系列、制造商
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
        licenseType: sellerData[0].licenseType,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku7",
        quantity: 1,
      });
      const genRecordId = genRecord._id.toString();
      // 创建MIIT licenses
      await miitLicenseModel.insertMany([
        {
          imei: testData.imeiNumbers[0],
          licenseNumber: testData.licenses[0],
        },
        {
          imei: testData.imeiNumbers[1],
          licenseNumber: testData.licenses[1],
        },
      ]);

      const result = await deviceGenRecordService.provisionDevice(
        genRecordId,
        testData.imeiNumbers,
      );

      expect(result).toBeNull();
    });

    it("should return null when licenseType is null", async () => {
      const testData = generateUniqueTestData("nonlicenseType");
      const { deviceData, sellerData } = testData;
      // 1. 先创建真实的渠道商没有licenseType
      const seller = await deviceSellerModel.create({
        sellerName: sellerData[0].name,
      });

      // 2. 创建生成记录，使用真实的 id
      const genRecord = await deviceGenRecordModel.create({
        mfrId: new ObjectId().toString(),
        seller: seller._id,
        series: new ObjectId().toString(),
        mfrWeek: dayjs().format("YYYYWW"),
        sku: "sku8",
        quantity: 1,
      });
      const genRecordId = genRecord._id.toString();
      // 创建MIIT licenses但不创建设备
      await miitLicenseModel.insertMany([
        {
          imei: testData.imeiNumbers[0],
          licenseNumber: testData.licenses[0],
        },
        {
          imei: testData.imeiNumbers[1],
          licenseNumber: testData.licenses[1],
        },
      ]);
      // 创建一个设备
      const device = new deviceModel({
        ...deviceData,
        genRecordId,
        status: DeviceStatus.UNSPECIFIED,
      });
      await device.save();
      await expect(
        deviceGenRecordService.provisionDevice(
          genRecordId,
          testData.imeiNumbers,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });
});

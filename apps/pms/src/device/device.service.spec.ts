import { faker } from "@faker-js/faker";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { ObjectId } from "mongodb";
import { connect, Connection, Model, Types } from "mongoose";
import { nanoid } from "nanoid";

import { settings } from "src/config";
import { Counter, CounterSchema, CounterService } from "src/counter";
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
import { Reseller, ResellerSchema, ResellerService } from "src/reseller";
import {
  StockTxn,
  StockTxnMethod,
  StockTxnOutboundType,
  StockTxnSchema,
  StockTxnService,
  StockTxnStatus,
  StockTxnType,
} from "src/stock-txn";

import { DeviceService } from "./device.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import {
  Device,
  DeviceAbnormalState,
  DeviceSchema,
  DeviceStatus,
  DeviceStockStatus,
} from "./entities/device.entity";

const mockDevice = (eid: string): CreateDeviceDto => ({
  name: "1234",
  eid,
  sn: eid,
  sku: "1234",
  mfrId: new ObjectId().toString(),
  seriesId: new ObjectId().toString(),
  sellerId: new ObjectId().toString(),
  guaranteeDays: 365,
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-device-test`;

describe("DeviceService", () => {
  let deviceService: DeviceService;
  let deviceMfrService: DeviceMfrService;
  let deviceSellerService: DeviceSellerService;
  let deviceSeriesService: DeviceSeriesService;
  let resellerService: ResellerService;
  let stockTxnService: StockTxnService;
  let mongoConnection: Connection;
  let deviceModel: Model<Device>;
  let deviceMfrModel: Model<DeviceMfr>;
  let deviceSellerModel: Model<DeviceSeller>;
  let deviceSeriesModel: Model<DeviceSeries>;
  let resellerModel: Model<Reseller>;
  let stockTxnModel: Model<StockTxn>;
  let counterModel: Model<Counter>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceModel = mongoConnection.model<Device>(Device.name, DeviceSchema);
    deviceMfrModel = mongoConnection.model<DeviceMfr>(
      DeviceMfr.name,
      DeviceMfrSchema,
    );
    deviceSellerModel = mongoConnection.model<DeviceSeller>(
      DeviceSeller.name,
      DeviceSellerSchema,
    );
    deviceSeriesModel = mongoConnection.model<DeviceSeries>(
      DeviceSeries.name,
      DeviceSeriesSchema,
    );
    counterModel = mongoConnection.model<Counter>(Counter.name, CounterSchema);
    resellerModel = mongoConnection.model<Reseller>(
      Reseller.name,
      ResellerSchema,
    );
    stockTxnModel = mongoConnection.model<StockTxn>(
      StockTxn.name,
      StockTxnSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceService,
        {
          provide: getModelToken(Device.name),
          useValue: deviceModel,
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
          provide: "REDIS_CLIENT",
          useValue: null,
        },
        EventEmitter2,
        ResellerService,
        {
          provide: getModelToken(Reseller.name),
          useValue: resellerModel,
        },
        StockTxnService,
        {
          provide: getModelToken(StockTxn.name),
          useValue: stockTxnModel,
        },
      ],
    }).compile();

    deviceService = module.get<DeviceService>(DeviceService);
    deviceMfrService = module.get<DeviceMfrService>(DeviceMfrService);
    deviceSellerService = module.get<DeviceSellerService>(DeviceSellerService);
    deviceSeriesService = module.get<DeviceSeriesService>(DeviceSeriesService);
    resellerService = module.get<ResellerService>(ResellerService);
    stockTxnService = module.get<StockTxnService>(StockTxnService);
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
    expect(deviceService).toBeDefined();
    expect(deviceMfrService).toBeDefined();
    expect(deviceSellerService).toBeDefined();
    expect(deviceSeriesService).toBeDefined();
    expect(resellerService).toBeDefined();
    expect(stockTxnService).toBeDefined();
  });

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  describe("createDevice", () => {
    it("should create a device", async () => {
      const toBeCreatedDto = mockDevice("eid-1");
      const device = await deviceService.create(toBeCreatedDto);
      expect(device).toBeDefined();

      const { seriesId, sellerId, mfrId, ...rest } = toBeCreatedDto;

      expect(device).toMatchObject({
        ...rest,
        series: await deviceSeriesService.get(seriesId),
        seller: await deviceSellerService.get(sellerId),
        mfr: await deviceMfrService.get(mfrId),
      });
    });

    it("should not create device with duplicated eid", async () => {
      const eid = "eid-1";
      await deviceService.create(mockDevice(eid));

      try {
        await deviceService.create(mockDevice(eid));
      } catch (e) {
        // code 11000对应DuplicateKey异常
        expect(e).toMatchObject({ code: 11000 });
      }
    });
  });

  describe("count", () => {
    it("should return 0 when no device", async () => {
      expect(await deviceService.count({})).toBe(0);
    });

    it("should return 1 when there is one device", async () => {
      await deviceService.create(mockDevice("eid-1"));
      expect(await deviceService.count({})).toBe(1);
    });
  });

  describe("list", () => {
    it("should return empty array when no device", async () => {
      expect(await deviceService.list({})).toEqual([]);
    });

    it("should return array of devices", async () => {
      await deviceService.create(mockDevice("eid-1"));
      await deviceService.create(mockDevice("eid-2"));
      const devices = await deviceService.list({});

      expect(devices).toHaveLength(2);
    });
  });

  describe("get", () => {
    it("should return null when no device", async () => {
      const notExistId = new Types.ObjectId();
      expect(await deviceService.get(notExistId.toString())).toBeNull();
    });

    it("should return device when there is one", async () => {
      const toBeCreate = mockDevice("eid-1");
      const device = await deviceService.create(toBeCreate);

      const found = await deviceService.get(device.id);
      expect(found).toBeDefined();
      const { seriesId, sellerId, mfrId, ...rest } = toBeCreate;

      expect(found).toMatchObject({
        ...rest,
        series: await deviceSeriesService.get(seriesId),
        seller: await deviceSellerService.get(sellerId),
        mfr: await deviceMfrService.get(mfrId),
      });
    });
  });

  describe("update", () => {
    it("should update device", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      const updateDto = { name: "updated name" };
      const updated = await deviceService.update(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
    });
  });

  describe("upsert", () => {
    it("should create device when not exist", async () => {
      const eid = "eid-1";
      const device = await deviceService.upsert(mockDevice(eid));
      expect(device).toBeDefined();
      expect(device).toMatchObject({ eid });
    });

    it("should update device when exist", async () => {
      const eid = "eid-1";
      const device = await deviceService.create(mockDevice(eid));
      const updateDto = { name: "updated name" };
      const updated = await deviceService.upsert({
        ...device.toJSON(),
        ...updateDto,
        eid: device.eid,
        sn: device.sn,
        sku: device.sku,
      });
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
    });
  });

  describe("delete", () => {
    it("should delete device", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      await deviceService.delete(device.id);
      expect(await deviceService.get(device.id)).toBeNull();
    });
  });

  describe("getByEid and getBySn", () => {
    it("should get device by eid", async () => {
      const eid = `eid-${nanoid()}`;
      const sn = `sn-${nanoid()}`;
      const name = `name-${nanoid()}`;
      const sku = `sku-${nanoid()}`;
      await deviceService.create({
        name,
        sku,
        eid,
        sn,
      });
      const device = await deviceService.getByEid(eid);
      expect(device.name).toBe(name);
    });

    it("should get device by sn", async () => {
      const eid = `eid-${nanoid()}`;
      const sn = `sn-${nanoid()}`;
      const name = `name-${nanoid()}`;
      const sku = `sku-${nanoid()}`;
      await deviceService.create({
        name,
        sku,
        eid,
        sn,
      });
      const device = await deviceService.get(sn);
      expect(device.name).toBe(name);
    });
  });

  describe("aggregate", () => {
    it("should return empty array when no device", async () => {
      expect(await deviceService.aggregate({}, {})).toEqual([]);
    });

    it("should return array of devices", async () => {
      await deviceService.create(mockDevice("eid-1"));
      await deviceService.create(mockDevice("eid-2"));
      const aggResult = await deviceService.aggregate({}, {});
      expect(aggResult).toMatchObject([{ count: 2 }]);
    });
  });

  describe("inbound", () => {
    it("should update stock state to inbound", async () => {
      const stockTxn = await stockTxnService.create({
        method: StockTxnMethod.DIRECT,
        type: StockTxnType.INBOUND,
        operateIp: faker.internet.ip(),
        uid: "xxxx",
        total: faker.number.int(),
        success: faker.number.int(),
        status: StockTxnStatus.COMPLETED,
      });

      const device = await deviceService.create(mockDevice("eid-1"));
      const inboundDevice = await deviceService.inbound({
        key: "id",
        keyValue: device.id,
        stockTxnId: stockTxn.id,
        notes: stockTxn.notes,
      });
      const { status, outboundType, reseller, lastStockTxn, updateAt } =
        inboundDevice.stockState;
      expect(status).toBe(DeviceStockStatus.IN_STOCK);
      expect(outboundType).toBeUndefined();
      expect(reseller).toBeUndefined();
      expect(lastStockTxn).toBeDefined();
      expect(lastStockTxn.id).toBe(stockTxn.id);
      expect(updateAt).toBeDefined();
      expect(inboundDevice.abnormalStates).toContain(
        DeviceAbnormalState.NO_ABNORMAL,
      );
    });
  });

  describe("outbound", () => {
    it("should update stock state to outbound", async () => {
      const stockTxn = await stockTxnService.create({
        method: StockTxnMethod.DIRECT,
        type: StockTxnType.OUTBOUND,
        operateIp: faker.internet.ip(),
        uid: "xxxx",
        total: faker.number.int(),
        success: faker.number.int(),
        status: StockTxnStatus.COMPLETED,
      });

      const resellerMock = await resellerService.create({
        name: "reseller",
        bu: "bu",
      });

      const device = await deviceService.create(mockDevice("eid-1"));
      const outboundDevice = await deviceService.outbound({
        key: "id",
        keyValue: device.id,
        outboundType: StockTxnOutboundType.RETAIL,
        resellerId: resellerMock.id,
        stockTxnId: stockTxn.id,
        notes: stockTxn.notes,
      });
      const { status, outboundType, reseller, lastStockTxn, updateAt } =
        outboundDevice.stockState;
      expect(status).toBe(DeviceStockStatus.STOCK_OUT);
      expect(outboundType).toBe(StockTxnOutboundType.RETAIL);
      expect(reseller).toBeDefined();
      expect(reseller.id).toBe(resellerMock.id);
      expect(lastStockTxn).toBeDefined();
      expect(lastStockTxn.id).toBe(stockTxn.id);
      expect(updateAt).toBeDefined();
      expect(outboundDevice.abnormalStates).toContain(
        DeviceAbnormalState.ABNORMAL_SHIPPING,
      );
    });
  });

  describe("update activation status", () => {
    it("should update device activation status", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      const updateDto = {
        activateAt: new Date(),
        activateIp: "0.0.0.1",
      };
      const updated = await deviceService.updateActivationStatus(
        device.id,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.abnormalStates).toContain(DeviceAbnormalState.NO_ABNORMAL);
    });

    it("should update device activation status and abnormal states", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      device.destroyAt = new Date(Date.now() - 10000);
      await device.save();

      const updateDto = {
        activateAt: new Date(),
        activateIp: "0.0.0.1",
      };
      const updated = await deviceService.updateActivationStatus(
        device.sn,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.abnormalStates).toContain(
        DeviceAbnormalState.ACTIVED_AFTER_DESTRUCTION,
      );
    });
  });

  describe("update last seen", () => {
    it("should update device last seen", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      const updateDto = {
        lastSeenAt: new Date(),
        lastSeenIp: "0.0.0.1",
      };
      const updated = await deviceService.updateLastSeen(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.abnormalStates).toContain(DeviceAbnormalState.NO_ABNORMAL);
    });

    it("should update device last seen status and abnormal states", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      device.destroyAt = new Date(Date.now() - 10000);
      await device.save();

      const updateDto = {
        lastSeenAt: new Date(),
        lastSeenIp: "0.0.0.1",
      };
      const updated = await deviceService.updateLastSeen(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.abnormalStates).toContain(
        DeviceAbnormalState.IN_USE_AFTER_DESTRUCTION,
      );
    });
  });

  describe("update status", () => {
    it("should update device status", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      const updateDto = {
        status: DeviceStatus.DESTROYED,
        statUpdDesc: "Destroyed",
      };
      const updated = await deviceService.updateStatus(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.statusUpdateAt).toBeDefined();
      expect(updated.destroyAt).toBeDefined();
      expect(updated.abnormalStates).toContain(DeviceAbnormalState.NO_ABNORMAL);
    });

    it("should update device status and abnormal states", async () => {
      const device = await deviceService.create(mockDevice("eid-1"));
      device.stockState = {
        status: DeviceStockStatus.STOCK_OUT,
        lastStockTxn: null,
      };
      await device.save();

      const updateDto = { status: DeviceStatus.RETURNED };
      const updated = await deviceService.updateStatus(device.id, updateDto);
      expect(updated).toBeDefined();
      expect(updated).toMatchObject(updateDto);
      expect(updated.statusUpdateAt).toBeDefined();
      expect(updated.abnormalStates).toContain(
        DeviceAbnormalState.REFUNDED_NO_RECEIVED,
      );
    });
  });

  describe("calcAbnormalStates", () => {
    it("should calculate and update abnormal states with REFUNDED_NO_RECEIVED", async () => {
      const device = new deviceModel({
        status: DeviceStatus.RETURNED,
        stockState: { status: DeviceStockStatus.STOCK_OUT },
        lastSeenAt: null,
        destroyAt: null,
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.REFUNDED_NO_RECEIVED,
      );
    });

    it("should calculate and update abnormal states with REFUND_ONLY", async () => {
      const device = new deviceModel({
        status: DeviceStatus.DESTROYED,
        stockState: { status: DeviceStockStatus.STOCK_OUT },
        lastSeenAt: null,
        destroyAt: new Date(),
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.REFUND_ONLY,
      );
    });

    it("should calculate and update abnormal states with ABNORMAL_SHIPPING", async () => {
      const device = new deviceModel({
        status: DeviceStatus.WAITING,
        stockState: { status: DeviceStockStatus.STOCK_OUT },
        lastSeenAt: null,
        destroyAt: null,
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.ABNORMAL_SHIPPING,
      );
    });

    it("should calculate and update abnormal states with PENDING_SHIPMENT", async () => {
      const device = new deviceModel({
        status: DeviceStatus.SHIPPED,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: null,
        destroyAt: null,
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.PENDING_SHIPMENT,
      );
    });

    it("should calculate and update abnormal states with IN_USE_AFTER_DESTRUCTION", async () => {
      const device = new deviceModel({
        status: DeviceStatus.DESTROYED,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: new Date(),
        destroyAt: new Date(Date.now() - 10000), // lastSeenAt 比 destroyAt 晚
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.IN_USE_AFTER_DESTRUCTION,
      );
    });

    it("should calculate and update abnormal states with ACTIVED_BEFORE_SHIPPING", async () => {
      const device = new deviceModel({
        status: DeviceStatus.WAITING,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: null,
        destroyAt: null,
        activateAt: new Date(),
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.ACTIVED_BEFORE_SHIPPING,
      );
    });

    it("should calculate and update abnormal states with ACTIVED_AFTER_DESTRUCTION", async () => {
      const device = new deviceModel({
        status: DeviceStatus.DESTROYED,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: null,
        destroyAt: new Date(Date.now() - 10000),
        activateAt: new Date(),
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.ACTIVED_AFTER_DESTRUCTION,
      );
    });

    it("should return NO_ABNORMAL if no conditions are met", async () => {
      const device = new deviceModel({
        status: DeviceStatus.WAITING,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: null,
        destroyAt: null,
        activateAt: null,
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.NO_ABNORMAL,
      );
    });

    it("should calculate and update abnormal states with multiple abnormal states", async () => {
      const device = new deviceModel({
        status: DeviceStatus.RETURNED,
        stockState: { status: DeviceStockStatus.IN_STOCK },
        lastSeenAt: new Date(),
        destroyAt: new Date(Date.now() - 10000),
        activateAt: new Date(),
      });
      await device.save();

      const updatedDevice = await deviceService.calcAbnormalStates(device.id);

      expect(updatedDevice).toBeDefined();
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.IN_USE_AFTER_DESTRUCTION,
      );
      expect(updatedDevice.abnormalStates).toContain(
        DeviceAbnormalState.ACTIVED_AFTER_DESTRUCTION,
      );
    });
  });

  describe("update sales order no", () => {
    it("should update sales order no", async () => {
      const salesOrderNo = "SO12345";
      const device = await deviceService.create(mockDevice("eid-1"));
      const updateDto = { salesOrderNo };
      const updated = await deviceService.updateSalesOrderNo(
        device.id,
        updateDto,
      );
      expect(updated).toBeDefined();
      expect(updated.salesOrderNo).toBe(salesOrderNo);
    });

    it("should return devices matching sales order no", async () => {
      const salesOrderNo = "SO12345";
      const device1 = await deviceService.create(mockDevice("eid-1"));
      await deviceService.updateSalesOrderNo(device1.id, { salesOrderNo });
      await deviceService.create(mockDevice("eid-2"));

      const result = await deviceService.list({ salesOrderNo: [salesOrderNo] });

      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(device1.id);
      expect(result[0].salesOrderNo).toBe(salesOrderNo);
    });
  });

  describe("updateDeviceProvistion", () => {
    it("should update device status from UNSPECIFIED to WAITING", async () => {
      const genRecordId = "gen-record-123";
      const device = await deviceService.create({
        ...mockDevice("eid-provision-1"),
        genRecordId,
      });
      // 设置设备状态为 UNSPECIFIED
      device.status = DeviceStatus.UNSPECIFIED;
      await device.save();

      const result = await deviceService.updateDeviceProvistion(genRecordId);

      expect(result).toBeDefined();
      expect(result.sn).toBe(device.sn);
      expect(result.eid).toBe(device.eid);

      // 验证设备状态已更新
      const updatedDevice = await deviceService.get(device.id);
      expect(updatedDevice.status).toBe(DeviceStatus.WAITING);
      expect(updatedDevice.statusUpdateAt).toBeDefined();
    });

    it("should return null when device not found", async () => {
      const result = await deviceService.updateDeviceProvistion(
        "non-existent-gen-record",
      );
      expect(result).toBeNull();
    });

    it("should return null when device status is not UNSPECIFIED", async () => {
      const genRecordId = "gen-record-456";
      const device = await deviceService.create({
        ...mockDevice("eid-provision-2"),
        genRecordId,
      });
      // 设置设备状态为 WAITING (不是 UNSPECIFIED)
      device.status = DeviceStatus.WAITING;
      await device.save();

      const result = await deviceService.updateDeviceProvistion(genRecordId);
      expect(result).toBeNull();
    });
  });
});

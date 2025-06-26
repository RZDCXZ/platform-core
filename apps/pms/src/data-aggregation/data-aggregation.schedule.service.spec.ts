import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import dayjs from "@repo/ts-utils/dayjs";
import { connect, Connection, Model } from "mongoose";

import { settings } from "src/config";
import {
  Device,
  DeviceSchema,
  DeviceStatus,
  DeviceStockStatus,
} from "src/device";
import { DeviceMfr, DeviceMfrSchema } from "src/device-mfr";
import { DeviceSeller, DeviceSellerSchema } from "src/device-seller";
import { DeviceSeries, DeviceSeriesSchema } from "src/device-series";
import { Reseller, ResellerSchema } from "src/reseller";
import { StockTxn, StockTxnSchema } from "src/stock-txn";

import { DataAggregationScheduleService } from "./data-aggregation.schedule.service";
import { DataAggregationService } from "./data-aggregation.service";
import {
  StockSnapshot,
  StockSnapshotSchema,
} from "./entities/stock-snapshot.entity";

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-stock-hourly-snapshot-schedule-test`;
describe("DataAggregationService", () => {
  let mongoConnection: Connection;
  let dataAggregationScheduleService: DataAggregationScheduleService;
  let deviceModel: Model<Device>;
  let stockSnapshotModel: Model<StockSnapshot>;
  let deviceSellerModel: Model<DeviceSeller>;
  let resellerModel: Model<Reseller>;
  let stockTxnModel: Model<StockTxn>;
  let deviceSeriesModel: Model<DeviceSeries>;
  let deviceMfrModel: Model<DeviceMfr>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceModel = mongoConnection.model<Device>(Device.name, DeviceSchema);
    stockSnapshotModel = mongoConnection.model<StockSnapshot>(
      StockSnapshot.name,
      StockSnapshotSchema,
    );
    deviceSellerModel = mongoConnection.model<DeviceSeller>(
      DeviceSeller.name,
      DeviceSellerSchema,
    );
    resellerModel = mongoConnection.model<Reseller>(
      Reseller.name,
      ResellerSchema,
    );
    stockTxnModel = mongoConnection.model<StockTxn>(
      StockTxn.name,
      StockTxnSchema,
    );
    deviceSeriesModel = mongoConnection.model<DeviceSeries>(
      DeviceSeries.name,
      DeviceSeriesSchema,
    );
    deviceMfrModel = mongoConnection.model<DeviceMfr>(
      DeviceMfr.name,
      DeviceMfrSchema,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataAggregationService,
        DataAggregationScheduleService,
        {
          provide: getModelToken(Device.name),
          useValue: deviceModel,
        },
        {
          provide: getModelToken(StockSnapshot.name),
          useValue: stockSnapshotModel,
        },
        {
          provide: getModelToken(DeviceSeller.name),
          useValue: deviceSellerModel,
        },
        {
          provide: getModelToken(Reseller.name),
          useValue: resellerModel,
        },
        {
          provide: getModelToken(StockTxn.name),
          useValue: stockTxnModel,
        },
        {
          provide: "AIOT_CLIENT",
          useValue: {},
        },
        {
          provide: "PAL_CLIENT",
          useValue: {},
        },
        {
          provide: getModelToken(DeviceSeries.name),
          useValue: deviceSeriesModel,
        },
        {
          provide: getModelToken(DeviceMfr.name),
          useValue: deviceMfrModel,
        },
      ],
    }).compile();

    dataAggregationScheduleService = module.get<DataAggregationScheduleService>(
      DataAggregationScheduleService,
    );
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

  it("should connect to mongo", () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  const createDevices = async () => {
    const deviceMfr1 = await deviceMfrModel.create({
      mfrName: "mfr-1",
      mfrNo: 1,
    });
    const deviceMfr2 = await deviceMfrModel.create({
      mfrName: "mfr-2",
      mfrNo: 2,
    });
    const deviceMfr = [deviceMfr1.id, deviceMfr2.id];

    const deviceSeller1 = await deviceSellerModel.create({
      sellerName: "seller-1",
      sellerNo: 1,
    });
    const deviceSeller2 = await deviceSellerModel.create({
      sellerName: "seller-2",
      sellerNo: 2,
    });
    const deviceSeller = [deviceSeller1.id, deviceSeller2.id];

    const deviceSeries1 = await deviceSeriesModel.create({
      seriesName: "series-1",
      seriesNo: 1,
      bu: "bu-1",
    });
    const deviceSeries2 = await deviceSeriesModel.create({
      seriesName: "series-2",
      seriesNo: 2,
      bu: "bu-2",
    });

    const deviceSeries = [deviceSeries1.id, deviceSeries2.id];
    const reseller1 = await resellerModel.create({
      name: "reseller-1",
      bu: "bu-1",
    });
    const reseller2 = await resellerModel.create({
      name: "reseller-2",
      bu: "bu-2",
    });
    const reseller = [reseller1.id, reseller2.id];
    const devicesDocs = [
      // 可销售数量：数值取自销售状态中的可销售（WAITING）+IN_STOCK
      {
        name: "1",
        eid: "eid-1",
        sn: "sn-1",
        sku: "sku-1",
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: "mfr-week-1",
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[0],
        },
      },
      //待销毁数量：数值取自销售状态中的待销毁（RETURNED）+IN_STOCK
      {
        name: "2",
        eid: "eid-2",
        sn: "sn-2",
        sku: "sku-2",
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: "mfr-week-2",
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[0],
        },
      },
      //已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      {
        name: "3",
        eid: "eid-3",
        sn: "sn-3",
        sku: "sku-3",
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: "mfr-week-1",
        status: DeviceStatus.DESTROYED,
      },
      // 已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      // 仅退款数量：数值取自销售状态中的已销毁（DESTROYED）+STOCK_OUT
      {
        name: "4",
        eid: "eid-4",
        sn: "sn-4",
        sku: "sku-4",
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: "mfr-week-2",
        status: DeviceStatus.DESTROYED,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[0],
        },
      },
      // 仅退款数量：数值取自销售状态中的已销毁（DESTROYED）+STOCK_OUT
      // 已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      //销毁后仍在使用数量：数值取自lastSeenAt>destroyAt
      {
        name: "5",
        eid: "eid-5",
        sn: "sn-5",
        sku: "sku-5",
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: "mfr-week-1",
        status: DeviceStatus.DESTROYED,
        lastSeenAt: dayjs().subtract(1, "hour").toDate(),
        destroyAt: dayjs().subtract(2, "hour").toDate(),
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 待收货数量：数值取自销售状态中的已退款（RETURNED） + STOCK_OUT
      {
        name: "6",
        eid: "eid-6",
        sn: "sn-6",
        sku: "sku-6",
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: "mfr-week-2",
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 异常出货数量：数值取自有"异常类型"的物理设备（WAITING）+STOCK_OUT
      {
        name: "7",
        eid: "eid-7",
        sn: "sn-7",
        sku: "sku-7",
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: "mfr-week-1",
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 待发货数量：数值取自销售状态中的已售出（SHIPPED）+IN_STOCK
      {
        name: "8",
        eid: "eid-8",
        sn: "sn-8",
        sku: "sku-8",
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: "mfr-week-2",
        status: DeviceStatus.SHIPPED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[1],
        },
      },
      // 异常出货数量：数值取自有"异常类型"的物理设备（UNSPECIFIED）+STOCK_OUT
      {
        name: "9",
        eid: "eid-9",
        sn: "sn-9",
        sku: "sku-9",
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: "mfr-week-2",
        status: DeviceStatus.UNSPECIFIED, // 关键点
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 未指定数量：数值取自销售状态中的未指定（UNSPECIFIED）
      {
        name: "10",
        eid: "eid-10",
        sn: "sn-10",
        sku: "sku-10",
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: "mfr-week-1",
        status: DeviceStatus.UNSPECIFIED,
        stockState: {
          reseller: reseller[0],
        },
      },
    ];

    await deviceModel.insertMany(devicesDocs);
  };

  it("should generate stock snapshot data", async () => {
    await createDevices();

    const hourlySnapshot =
      await dataAggregationScheduleService.takeStockSnapshot(true, false);

    // 验证返回的聚合数据
    expect(hourlySnapshot).toMatchObject({
      availableStock: 1,
      toBeDestroyed: 1,
      destroyed: 3,
      toBeReceived: 1,
      abnormalShipped: 2,
      toBeShipped: 1,
      refundOnly: 2,
      usedAfterDestroyed: 1,
      unAvailableStock: 2,
    });

    // 验证没有存储快照数据
    const stockSnapshots = await stockSnapshotModel.find().sort({ sku: 1 });
    expect(stockSnapshots).toHaveLength(0);

    await dataAggregationScheduleService.takeStockSnapshot(false, true);

    // 验证存储的快照数据
    const stockHourlySnapshots = await stockSnapshotModel
      .find()
      .sort({ sku: 1 });

    expect(stockHourlySnapshots).toHaveLength(10);
    expect(stockHourlySnapshots).toMatchObject([
      {
        availableStock: 1,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 1,
      },
      {
        availableStock: 0,
        toBeDestroyed: 1,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 1,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 1,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 1,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 1,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 1,
        usedAfterDestroyed: 1,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 1,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 1,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 1,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 0,
      },
      {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 1,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
        unAvailableStock: 1,
      },
    ]);
  });
});

import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from '@repo/ts-utils/dayjs';
import { connect, Connection, Model } from 'mongoose';

import { settings } from 'src/config';
import {
  Device,
  DeviceSchema,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { DeviceMfr, DeviceMfrSchema } from 'src/device-mfr';
import { DeviceSeller, DeviceSellerSchema } from 'src/device-seller';
import { DeviceSeries, DeviceSeriesSchema } from 'src/device-series';
import { Reseller, ResellerSchema } from 'src/reseller';
import { StockTxn, StockTxnSchema } from 'src/stock-txn';

import { DataAggregationService } from './data-aggregation.service';
import {
  StockSnapshot,
  StockSnapshotSchema,
} from './entities/stock-snapshot.entity';

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-stock-hourly-snapshot-test`;
describe('DataAggregationService', () => {
  let mongoConnection: Connection;
  let dataAggregationService: DataAggregationService;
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
          provide: 'AIOT_CLIENT',
          useValue: {},
        },
        {
          provide: 'PAL_CLIENT',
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

    dataAggregationService = module.get<DataAggregationService>(
      DataAggregationService,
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

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  const createDevices = async () => {
    const deviceMfr1 = await deviceMfrModel.create({
      mfrName: 'mfr-1',
      mfrNo: 1,
    });
    const deviceMfr2 = await deviceMfrModel.create({
      mfrName: 'mfr-2',
      mfrNo: 2,
    });
    const deviceMfr = [deviceMfr1.id, deviceMfr2.id];

    const deviceSeller1 = await deviceSellerModel.create({
      sellerName: 'seller-1',
      sellerNo: 1,
    });
    const deviceSeller2 = await deviceSellerModel.create({
      sellerName: 'seller-2',
      sellerNo: 2,
    });
    const deviceSeller = [deviceSeller1.id, deviceSeller2.id];

    const deviceSeries1 = await deviceSeriesModel.create({
      seriesName: 'series-1',
      seriesNo: 1,
      bu: 'bu-1',
    });
    const deviceSeries2 = await deviceSeriesModel.create({
      seriesName: 'series-2',
      seriesNo: 2,
      bu: 'bu-2',
    });

    const deviceSeries = [deviceSeries1.id, deviceSeries2.id];
    const reseller1 = await resellerModel.create({
      name: 'reseller-1',
      bu: 'bu-1',
    });
    const reseller2 = await resellerModel.create({
      name: 'reseller-2',
      bu: 'bu-2',
    });
    const reseller = [reseller1.id, reseller2.id];
    const devicesDocs = [
      // 可销售数量：数值取自销售状态中的可销售（WAITING）+IN_STOCK
      {
        name: '1',
        eid: 'eid-1',
        sn: 'sn-1',
        sku: 'sku-1',
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: 'mfr-week-1',
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[0],
        },
      },
      //待销毁数量：数值取自销售状态中的待销毁（RETURNED）+IN_STOCK
      {
        name: '2',
        eid: 'eid-2',
        sn: 'sn-2',
        sku: 'sku-2',
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: 'mfr-week-2',
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[0],
        },
      },
      //已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      {
        name: '3',
        eid: 'eid-3',
        sn: 'sn-3',
        sku: 'sku-3',
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: 'mfr-week-1',
        status: DeviceStatus.DESTROYED,
      },
      // 已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      // 仅退款数量：数值取自销售状态中的已销毁（DESTROYED）+STOCK_OUT
      {
        name: '4',
        eid: 'eid-4',
        sn: 'sn-4',
        sku: 'sku-4',
        mfr: deviceMfr[0],
        series: deviceSeries[0],
        seller: deviceSeller[0],
        mfrWeek: 'mfr-week-2',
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
        name: '5',
        eid: 'eid-5',
        sn: 'sn-5',
        sku: 'sku-5',
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: 'mfr-week-1',
        status: DeviceStatus.DESTROYED,
        lastSeenAt: dayjs().subtract(1, 'hour').toDate(),
        destroyAt: dayjs().subtract(2, 'hour').toDate(),
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 待收货数量：数值取自销售状态中的已退款（RETURNED） + STOCK_OUT
      {
        name: '6',
        eid: 'eid-6',
        sn: 'sn-6',
        sku: 'sku-6',
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: 'mfr-week-2',
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 异常出货数量：数值取自有"异常类型"的物理设备（WAITING）+STOCK_OUT
      {
        name: '7',
        eid: 'eid-7',
        sn: 'sn-7',
        sku: 'sku-7',
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: 'mfr-week-1',
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
          reseller: reseller[1],
        },
      },
      // 待发货数量：数值取自销售状态中的已售出（SHIPPED）+IN_STOCK
      {
        name: '8',
        eid: 'eid-8',
        sn: 'sn-8',
        sku: 'sku-8',
        mfr: deviceMfr[1],
        series: deviceSeries[1],
        seller: deviceSeller[1],
        mfrWeek: 'mfr-week-2',
        status: DeviceStatus.SHIPPED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
          reseller: reseller[1],
        },
      },
    ];

    await deviceModel.insertMany(devicesDocs);
  };

  it('should generate stock snapshot data', async () => {
    await createDevices();

    const hourlySnapshot = await dataAggregationService.takeStockSnapshot(
      true,
      false,
    );

    // 验证返回的聚合数据
    expect(hourlySnapshot).toMatchObject({
      availableStock: 1,
      toBeDestroyed: 1,
      destroyed: 3,
      toBeReceived: 1,
      abnormalShipped: 1,
      toBeShipped: 1,
      refundOnly: 2,
      usedAfterDestroyed: 1,
    });

    // 验证没有存储快照数据
    const stockSnapshots = await stockSnapshotModel.find().sort({ sku: 1 });
    expect(stockSnapshots).toHaveLength(0);

    await dataAggregationService.takeStockSnapshot(false, true);

    // 验证存储的快照数据
    const stockHourlySnapshots = await stockSnapshotModel
      .find()
      .sort({ sku: 1 });

    expect(stockHourlySnapshots).toHaveLength(8);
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
      },
    ]);
  });

  it('should get stock stats', async () => {
    await createDevices();

    await dataAggregationService.takeStockSnapshot();

    const stockStats =
      await dataAggregationService.getStockSnapshotDailyTimeline({});

    expect(stockStats).toHaveLength(1);
    expect(stockStats).toMatchObject([
      {
        availableStock: 1,
        toBeDestroyed: 1,
        destroyed: 3,
        toBeReceived: 1,
        abnormalShipped: 1,
        toBeShipped: 1,
        refundOnly: 2,
        usedAfterDestroyed: 1,
      },
    ]);
  });

  it('should return data with correct time points', async () => {
    const timezone = 'UTC';
    // 创建测试数据：跨越多天，包含零点和非零点数据
    const snapshots = [
      {
        cutoffTime: dayjs.tz('2025-03-01 16:00', timezone).toDate(),
        mfrNo: 1,
        IotNo: 'mfr-week-1',
        sellerNo: 1,
        seriesNo: 1,
        sku: 'sku-1',
        reseller: 'reseller-1',
        availableStock: 10,
        toBeDestroyed: 2,
        destroyed: 1,
        toBeReceived: 3,
        abnormalShipped: 0,
        toBeShipped: 5,
        refundOnly: 1,
        usedAfterDestroyed: 0,
      },
      {
        cutoffTime: dayjs.tz('2025-03-01 00:00', timezone).toDate(),
        mfrNo: 1,
        IotNo: 'mfr-week-1',
        sellerNo: 1,
        seriesNo: 1,
        sku: 'sku-1',
        reseller: 'reseller-1',
        availableStock: 8,
        toBeDestroyed: 3,
        destroyed: 1,
        toBeReceived: 2,
        abnormalShipped: 1,
        toBeShipped: 4,
        refundOnly: 0,
        usedAfterDestroyed: 0,
      },
      {
        cutoffTime: dayjs.tz('2025-02-28 15:00', timezone).toDate(),
        mfrNo: 1,
        IotNo: 'mfr-week-1',
        sellerNo: 1,
        seriesNo: 1,
        sku: 'sku-1',
        reseller: 'reseller-1',
        availableStock: 6,
        toBeDestroyed: 4,
        destroyed: 1,
        toBeReceived: 1,
        abnormalShipped: 2,
        toBeShipped: 3,
        refundOnly: 0,
        usedAfterDestroyed: 0,
      },
      {
        cutoffTime: dayjs.tz('2025-02-22 22:00', timezone).toDate(),
        mfrNo: 1,
        IotNo: 'mfr-week-1',
        sellerNo: 1,
        seriesNo: 1,
        sku: 'sku-1',
        reseller: 'reseller-1',
        availableStock: 4,
        toBeDestroyed: 1,
        destroyed: 1,
        toBeReceived: 0,
        abnormalShipped: 1,
        toBeShipped: 2,
        refundOnly: 0,
        usedAfterDestroyed: 0,
      },
    ];

    await stockSnapshotModel.insertMany(snapshots);

    const result = await dataAggregationService.getStockSnapshotDailyTimeline({
      startTime: '2025-02-22',
      endTime: '2025-03-01',
      timezone,
      mfrNo: [1],
      sellerNo: [1],
      IotNo: ['mfr-week-1'],
      seriesNo: [1],
      sku: ['sku-1'],
      reseller: ['reseller-1'],
    });

    // 验证返回数据的时间点
    expect(result).toHaveLength(4);
    expect(
      dayjs.tz(result[0].cutoffTime, timezone).format('YYYY-MM-DD HH:mm'),
    ).toBe('2025-03-01 16:00'); // 最近记录
    expect(
      dayjs.tz(result[1].cutoffTime, timezone).format('YYYY-MM-DD HH:mm'),
    ).toBe('2025-03-01 00:00'); // 零点数据
    expect(
      dayjs.tz(result[2].cutoffTime, timezone).format('YYYY-MM-DD HH:mm'),
    ).toBe('2025-02-28 00:00'); // 插值数据
    expect(
      dayjs.tz(result[3].cutoffTime, timezone).format('YYYY-MM-DD HH:mm'),
    ).toBe('2025-02-22 22:00'); // 最早记录

    // 验证插值计算结果（2月28日的数据应该是15:00的数据和前一条数据的平均值）
    const interpolatedData = result[2];
    expect(interpolatedData.availableStock).toBe(5); // (6 + 4) / 2
    expect(interpolatedData.toBeDestroyed).toBe(3); // (4 + 1) / 2
  });

  it('should create stock snapshot', async () => {
    const createDto = {
      cutoffTime: new Date(),
      mfrNo: 1,
      IotNo: 'mfr-week-1',
      sellerNo: 1,
      seriesNo: 1,
      sku: 'test-sku',
      reseller: 'test-reseller',
      availableStock: 10,
      toBeDestroyed: 2,
      destroyed: 1,
      toBeReceived: 3,
      abnormalShipped: 0,
      toBeShipped: 5,
      refundOnly: 1,
      usedAfterDestroyed: 0,
    };

    const snapshot =
      await dataAggregationService.createStockSnapshot(createDto);

    expect(snapshot).toBeDefined();
    expect(snapshot.mfrNo).toBe(createDto.mfrNo);
    expect(snapshot.sku).toBe(createDto.sku);
    expect(snapshot.availableStock).toBe(createDto.availableStock);
  });

  it('should list all stock snapshots', async () => {
    const snapshots = [
      {
        cutoffTime: new Date(),
        mfrNo: 1,
        IotNo: 'mfr-week-1',
        sellerNo: 1,
        seriesNo: 1,
        sku: 'sku-1',
        reseller: 'reseller-1',
        availableStock: 10,
        toBeDestroyed: 2,
        destroyed: 1,
        toBeReceived: 3,
        abnormalShipped: 0,
        toBeShipped: 5,
        refundOnly: 1,
        usedAfterDestroyed: 0,
      },
      {
        cutoffTime: new Date(),
        mfrNo: 2,
        IotNo: 'mfr-week-2',
        sellerNo: 2,
        seriesNo: 2,
        sku: 'sku-2',
        reseller: 'reseller-2',
        availableStock: 5,
        toBeDestroyed: 1,
        destroyed: 0,
        toBeReceived: 2,
        abnormalShipped: 1,
        toBeShipped: 3,
        refundOnly: 0,
        usedAfterDestroyed: 0,
      },
    ];

    await stockSnapshotModel.insertMany(snapshots);

    const result = await dataAggregationService.listStockSnapshot({});

    expect(result).toHaveLength(2);
    expect(result[0].sku).toBe('sku-1');
    expect(result[1].sku).toBe('sku-2');
  });

  it('should get stock snapshot by id', async () => {
    const snapshot = await stockSnapshotModel.create({
      cutoffTime: new Date(),
      mfrNo: 1,
      IotNo: 'mfr-week-1',
      sellerNo: 1,
      seriesNo: 1,
      sku: 'test-sku',
      reseller: 'test-reseller',
      availableStock: 10,
      toBeDestroyed: 2,
      destroyed: 1,
      toBeReceived: 3,
      abnormalShipped: 0,
      toBeShipped: 5,
      refundOnly: 1,
      usedAfterDestroyed: 0,
    });

    const result = await dataAggregationService.getStockSnapshot(snapshot.id);

    expect(result).toBeDefined();
    expect(result.id).toBe(snapshot.id);
    expect(result.sku).toBe('test-sku');
  });

  it('should update stock snapshot', async () => {
    const snapshot = await stockSnapshotModel.create({
      cutoffTime: new Date(),
      mfrNo: 1,
      IotNo: 'mfr-week-1',
      sellerNo: 1,
      seriesNo: 1,
      sku: 'test-sku',
      reseller: 'test-reseller',
      availableStock: 10,
      toBeDestroyed: 2,
      destroyed: 1,
      toBeReceived: 3,
      abnormalShipped: 0,
      toBeShipped: 5,
      refundOnly: 1,
      usedAfterDestroyed: 0,
    });

    const updateDto = {
      availableStock: 15,
      toBeDestroyed: 3,
    };

    const updated = await dataAggregationService.updateStockSnapshot(
      snapshot.id,
      updateDto,
    );

    expect(updated).toBeDefined();
    expect(updated.id).toBe(snapshot.id);
    expect(updated.availableStock).toBe(15);
    expect(updated.toBeDestroyed).toBe(3);
  });

  it('should delete stock snapshot', async () => {
    const snapshot = await stockSnapshotModel.create({
      cutoffTime: new Date(),
      mfrNo: 1,
      IotNo: 'mfr-week-1',
      sellerNo: 1,
      seriesNo: 1,
      sku: 'test-sku',
      reseller: 'test-reseller',
      availableStock: 10,
      toBeDestroyed: 2,
      destroyed: 1,
      toBeReceived: 3,
      abnormalShipped: 0,
      toBeShipped: 5,
      refundOnly: 1,
      usedAfterDestroyed: 0,
    });

    await dataAggregationService.deleteStockSnapshot(snapshot.id);

    const deleted = await stockSnapshotModel.findById(snapshot.id);
    expect(deleted).toBeNull();
  });

  describe('getStockSnapshotDailyTimeline performance', () => {
    beforeEach(async () => {
      // 生成大量测试数据
      const baseTime = dayjs.tz('2025-01-01', 'UTC');
      const snapshots = [];

      // 生成30天的数据，每天24个时间点
      for (let day = 0; day < 30; day++) {
        for (let hour = 0; hour < 24; hour++) {
          // 每个时间点生成多个不同维度的数据
          for (let mfr = 1; mfr <= 5; mfr++) {
            for (let seller = 1; seller <= 3; seller++) {
              snapshots.push({
                cutoffTime: baseTime.add(day, 'day').add(hour, 'hour').toDate(),
                mfrNo: mfr,
                IotNo: `mfr-week-${mfr}`,
                sellerNo: seller,
                seriesNo: mfr,
                sku: `sku-${mfr}`,
                reseller: `reseller-${seller}`,
                availableStock: Math.floor(Math.random() * 100),
                toBeDestroyed: Math.floor(Math.random() * 20),
                destroyed: Math.floor(Math.random() * 10),
                toBeReceived: Math.floor(Math.random() * 30),
                abnormalShipped: Math.floor(Math.random() * 5),
                toBeShipped: Math.floor(Math.random() * 40),
                refundOnly: Math.floor(Math.random() * 10),
                usedAfterDestroyed: Math.floor(Math.random() * 5),
              });
            }
          }
        }
      }

      await stockSnapshotModel.insertMany(snapshots);

      console.log(`insert ${snapshots.length} stock snapshot data`);
    });

    it('should handle large dataset efficiently', async () => {
      const startTime = process.hrtime();

      const result = await dataAggregationService.getStockSnapshotDailyTimeline(
        {
          startTime: '2025-01-01',
          endTime: '2025-01-30',
          timezone: 'UTC',
          mfrNo: [1, 2],
          sellerNo: [1, 2],
        },
      );

      const diff = process.hrtime(startTime);
      const executionTime = (diff[0] * 1e9 + diff[1]) / 1e6; // 转换为毫秒

      // 验证结果正确性
      expect(result.length).toBeGreaterThan(0);

      // 验证执行时间
      expect(executionTime).toBeLessThan(5000); // 假设期望执行时间小于5秒

      // 记录性能指标
      console.log(
        `Execution time: ${executionTime}ms, Results: ${result.length}`,
      );
    });

    it('should perform well with different time ranges', async () => {
      const testCases = [
        { days: 1, description: 'Single day' },
        { days: 7, description: 'Week' },
        { days: 30, description: 'Month' },
      ];

      for (const testCase of testCases) {
        const startTime = process.hrtime();

        const result =
          await dataAggregationService.getStockSnapshotDailyTimeline({
            startTime: '2025-01-01',
            endTime: dayjs
              .tz('2025-01-01', 'UTC')
              .add(testCase.days - 1, 'day')
              .format('YYYY-MM-DD'),
            timezone: 'UTC',
            mfrNo: [1],
            sellerNo: [1],
          });

        const diff = process.hrtime(startTime);
        const executionTime = (diff[0] * 1e9 + diff[1]) / 1e6;

        console.log(
          `${testCase.description} - Execution time: ${executionTime}ms, Results: ${result.length}`,
        );
        expect(executionTime).toBeLessThan(testCase.days * 1000); // 假设每天数据处理时间不超过1秒
      }
    });

    it('should perform well with different filter combinations', async () => {
      const testCases = [
        {
          description: 'Single mfr and seller',
          filters: { mfrNo: [1], sellerNo: [1] },
        },
        {
          description: 'Multiple mfrs',
          filters: { mfrNo: [1, 2, 3], sellerNo: [1] },
        },
        {
          description: 'Multiple sellers',
          filters: { mfrNo: [1], sellerNo: [1, 2, 3] },
        },
        {
          description: 'Multiple mfrs and sellers',
          filters: { mfrNo: [1, 2, 3], sellerNo: [1, 2, 3] },
        },
      ];

      for (const testCase of testCases) {
        const startTime = process.hrtime();

        const result =
          await dataAggregationService.getStockSnapshotDailyTimeline({
            startTime: '2025-01-01',
            endTime: '2025-01-07',
            timezone: 'UTC',
            ...testCase.filters,
          });

        const diff = process.hrtime(startTime);
        const executionTime = (diff[0] * 1e9 + diff[1]) / 1e6;

        console.log(
          `${testCase.description} - Execution time: ${executionTime}ms, Results: ${result.length}`,
        );
        expect(executionTime).toBeLessThan(3000); // 假设期望执行时间小于3秒
      }
    });
  });
});

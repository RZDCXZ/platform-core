import { faker } from '@faker-js/faker';
import {
  getGearState,
  getProjectGearBySn,
  countProjectGears as countProjectGearsFn,
} from '@haivivi-platform/aiot-sdk-ts';
import { getUser as getAuthUser } from '@haivivi-platform/auth-sdk-ts';
import {
  getMembershipByUser as getMembershipByUserFn,
  getVirtualDeviceBySn as getVirtualDeviceBySnFn,
  countVirtualDevices as countVirtualDevicesFn,
  listDeviceLogs as listDeviceLogsFn,
  listPayments as listPaymentsFn,
} from '@haivivi-platform/pal-sdk-ts';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { ObjectId } from 'mongodb';
import { connect, Connection, Model, Types } from 'mongoose';

import { settings } from 'src/config';
import {
  Device,
  DeviceAbnormalState,
  DeviceSchema,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { DeviceMfr, DeviceMfrSchema } from 'src/device-mfr';
import { DeviceSeller, DeviceSellerSchema } from 'src/device-seller';
import { DeviceSeries, DeviceSeriesSchema } from 'src/device-series';
import { maskPhoneNumber } from 'src/lib/lang/phone';
import { Product, ProductSchema, ProductService } from 'src/product';
import { Reseller, ResellerSchema } from 'src/reseller';
import { StockTxn, StockTxnOutboundType, StockTxnSchema } from 'src/stock-txn';

import { ListStockItemQuery } from './dto/list-stock-item.dto';
import { GearState } from './entities/gear-state.entity';
import { GearStats } from './entities/gear-stats.entity';
import {
  StockHourlySnapshot,
  StockHourlySnapshotSchema,
} from './entities/stock-hourly-snapshot.entity';
import { WorkService } from './work.service';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

const mockGearInfo = {
  id: new ObjectId().toString(),
  firstSeenAt: faker.date.past(),
  lastSeenAt: faker.date.recent(),
  firstSeenIp: faker.internet.ip(),
  lastSeenIp: faker.internet.ip(),
};

const mockGearState: GearState = {
  time: 1704627672474,
  state: 'sleeping',
  update_at: 1704627672474,
};

const mockGearStats: GearStats = {
  time: 1704627672474,
  last_reset_at: 1704627672474,
  volume: {
    percentage: 27,
    update_at: 1704627672474,
  },
  battery: {
    percentage: 27,
    is_charging: false,
    voltage: 3700,
    temperature: 30.5,
    original_capacity: 3000,
    current_capacity: 2100,
    cycle_count: 150,
  },
  wifi_network: {
    ip: '192.168.1.2',
    gateway: '192.168.1.1/24',
    dns: ['192.168.1.1'],
    ssid: 'HAIVIVI-IoT',
    bssid: '4a:81:d4:8a:4a:93',
    security: 'WPA2',
    rssi: -30,
    mac: '4a:81:d4:8a:4a:93',
  },
  system_version: {
    current_build: 1386,
    currenct_version: '1.0.0',
    update_at: 1704627672474,
    installing_build: 1456,
    installing_version: '1.0.0',
    installing_percentage: 20,
  },
  wifi_store: {
    list: [
      {
        ssid: 'Network1',
        security: 'WPA2',
        last_connect_at: 1704627672474,
      },
    ],
    update_at: 1704627672474,
  },
  wifi_scan: {
    list: [
      {
        ssid: 'Network1',
        rssi: -45,
        security: 'WPA2',
        bssid: '00:1A:2B:3C:4D:5F',
      },
    ],
    update_at: 1704627672474,
  },
  system_cpu: {
    load_avg: 1.8,
    cores: 4,
    temperature: 20,
  },
  system_mem: {
    total: 4096,
    free: 2048,
    used: 1024,
  },
  system_disk: [
    {
      total: 128000,
      available: 100000,
    },
  ],
};

const mockGearStateResult = {
  state: mockGearState,
  stats: mockGearStats,
};

export const getVirtualDeviceBySn = {
  uid: 1,
  id: 1,
  deviceSn: '1',
  character: {
    type: faker.commerce.productMaterial(), // 角色类型
    voice: {
      voicer: faker.lorem.word(),
    },
  },
  name: faker.internet.userName(), // 设备名称
  bindAt: '2024-09-24T06:00:00.000Z', // 设备绑定时间
  createAt: faker.date.past(), // 设备创建时间
  updateAt: faker.date.recent(), // 设备更新时间
  child: {
    name: faker.lorem.word(),
  },
  presetPrompts: Array.from({
    length: faker.number.int({ min: 0, max: 5 }),
  }).map(() => ({
    title: faker.lorem.sentence(),
    prompt: faker.lorem.sentence(), // 模拟预设提示词
    id: faker.string.uuid(),
  })),
  prompt: faker.datatype.boolean() ? null : faker.lorem.paragraph(), // 自定义提示词，可能为空
};

export const getUser = {
  id: 1,
  createAt: faker.date.past(), // 用户注册时间
  phone: faker.phone.number(), // 用户手机号码
  dialingPrefix: '+86', // 手机区号
  expireAt: faker.date.future(), // 会员有效期
  registerIp: faker.internet.ip(), // 注册 IP
  idVerified: faker.datatype.boolean(), // 实名认证是否通过
  identity: {
    verified: faker.datatype.boolean(),
  },
};

export const countVirtualDevices = {
  id: 1,
  count: faker.number.int({ min: 1, max: 100 }),
};

export const countProjectGears = {
  id: 1,
  count: faker.number.int({ min: 1, max: 100 }),
};
export const getMembershipByUser = {
  id: 1,
  count: faker.number.int({ min: 1, max: 100 }),
  gtmLabels: [faker.lorem.word()],
  expireAt: faker.date.future().toLocaleString(),
};

export const listDeviceLogs = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  createAt: faker.date.past().toLocaleString(), // 用户注册时间
  type: faker.lorem.word(), // 日志类型
  payload: faker.lorem.paragraph(), // 日志内容
}));

export const listPayments = Array.from({ length: 10 }, (_, i) => {
  const type = faker.lorem.word();
  const name = faker.lorem.word();
  return {
    subscription: { plan: { type, name } },
    id: i,
    createAt: faker.date.past().toLocaleString(),
    data: '{"expireAtAfterPurchase":"test"}',
  };
});

const mongoUrl = `${settings.mongo.testBaseUrl}/haivivi-pms-work-service-test`;
jest.mock('@haivivi-platform/auth-sdk-ts', () => ({
  getUser: jest.fn(),
}));
jest.mock('@haivivi-platform/aiot-sdk-ts', () => ({
  getProjectGearBySn: jest.fn(),
  getGearState: jest.fn(),
  countProjectGears: jest.fn(),
}));
jest.mock('@haivivi-platform/pal-sdk-ts', () => ({
  getMembershipByUser: jest.fn(),
  getVirtualDeviceBySn: jest.fn(),
  countVirtualDevices: jest.fn(),
  listDeviceLogs: jest.fn(),
  listPayments: jest.fn(),
}));

describe('WorkService', () => {
  let mongoConnection: Connection;
  let deviceModel: Model<Device>;
  let stockHourlySnapshotModel: Model<StockHourlySnapshot>;
  let workService: WorkService;
  let productService: ProductService;
  let deviceSellerModel: Model<DeviceSeller>;
  let resellerModel: Model<Reseller>;
  let stockTxnModel: Model<StockTxn>;
  let deviceSeriesModel: Model<DeviceSeries>;
  let deviceMfrModel: Model<DeviceMfr>;
  let productModel: Model<Product>;

  beforeAll(async () => {
    mongoConnection = (await connect(mongoUrl)).connection;
    deviceModel = mongoConnection.model<Device>(Device.name, DeviceSchema);
    stockHourlySnapshotModel = mongoConnection.model<StockHourlySnapshot>(
      StockHourlySnapshot.name,
      StockHourlySnapshotSchema,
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
    productModel = mongoConnection.model<Product>(Product.name, ProductSchema);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkService,
        ProductService,
        {
          provide: getModelToken(Device.name),
          useValue: deviceModel,
        },
        {
          provide: getModelToken(StockHourlySnapshot.name),
          useValue: stockHourlySnapshotModel,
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
          provide: getModelToken(Product.name),
          useValue: productModel,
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

    workService = module.get<WorkService>(WorkService);
    productService = module.get<ProductService>(ProductService);

    (getAuthUser as jest.Mock).mockResolvedValue({
      data: getUser,
    });

    (getProjectGearBySn as jest.Mock).mockResolvedValue({
      data: mockGearInfo,
    });

    (getGearState as jest.Mock).mockResolvedValue({
      data: mockGearStateResult,
    });

    (countProjectGearsFn as jest.Mock).mockResolvedValue({
      data: countProjectGears,
    });

    (getMembershipByUserFn as jest.Mock).mockResolvedValue({
      data: getMembershipByUser,
    });

    (getVirtualDeviceBySnFn as jest.Mock).mockResolvedValue({
      data: getVirtualDeviceBySn,
    });

    (countVirtualDevicesFn as jest.Mock).mockResolvedValue({
      data: countVirtualDevices,
    });

    (listDeviceLogsFn as jest.Mock).mockResolvedValue({
      data: listDeviceLogs,
      response: {
        headers: {
          get: (header: string) => {
            if (header === 'x-total-count') {
              return '10';
            }
            return null;
          },
        },
      },
    });

    (listPaymentsFn as jest.Mock).mockResolvedValue({
      data: listPayments,
      response: {
        headers: {
          get: (header: string) => {
            if (header === 'x-total-count') {
              return '10';
            }
            return null;
          },
        },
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

  it('should connect to mongo', () => {
    const connectedUrl = `mongodb://${mongoConnection.host}:${mongoConnection.port}/${mongoConnection.name}`;
    expect(connectedUrl).toEqual(mongoUrl);
  });

  const createDevices = async () => {
    const devicesDocs = [
      // 可销售数量：数值取自销售状态中的可销售（WAITING）+IN_STOCK
      {
        name: '1',
        eid: 'eid-1',
        sn: 'sn-1',
        sku: 'sku-1',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
        },
      },
      //待销毁数量：数值取自销售状态中的待销毁（RETURNED）+IN_STOCK
      {
        name: '2',
        eid: 'eid-2',
        sn: 'sn-2',
        sku: 'sku-2',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
        },
      },
      //已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      {
        name: '3',
        eid: 'eid-3',
        sn: 'sn-3',
        sku: 'sku-3',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.DESTROYED,
      },
      // 已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
      // 仅退款数量：数值取自销售状态中的已销毁（DESTROYED）+STOCK_OUT
      {
        name: '4',
        eid: 'eid-4',
        sn: 'sn-4',
        sku: 'sku-4',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.DESTROYED,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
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
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.DESTROYED,
        lastSeenAt: dayjs().subtract(1, 'hour').toDate(),
        destroyAt: dayjs().subtract(2, 'hour').toDate(),
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
        },
      },
      // 待收货数量：数值取自销售状态中的已退款（RETURNED） + STOCK_OUT
      {
        name: '6',
        eid: 'eid-6',
        sn: 'sn-6',
        sku: 'sku-6',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.RETURNED,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
        },
      },
      // 异常出货数量：数值取自有“异常类型”的物理设备（WAITING）+STOCK_OUT
      {
        name: '7',
        eid: 'eid-7',
        sn: 'sn-7',
        sku: 'sku-7',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.WAITING,
        stockState: {
          status: DeviceStockStatus.STOCK_OUT,
        },
      },
      // 待发货数量：数值取自销售状态中的已售出（SHIPPED）+IN_STOCK
      {
        name: '8',
        eid: 'eid-8',
        sn: 'sn-8',
        sku: 'sku-8',
        mfrId: new ObjectId().toString(),
        seriesId: new ObjectId().toString(),
        sellerId: new ObjectId().toString(),
        status: DeviceStatus.SHIPPED,
        stockState: {
          status: DeviceStockStatus.IN_STOCK,
        },
      },
    ];

    await deviceModel.insertMany(devicesDocs);
  };

  const createSnapshots = async () => {
    const mockData = {
      availableStock: 1,
      toBeDestroyed: 1,
      destroyed: 3,
      toBeReceived: 1,
      abnormalShipped: 1,
      toBeShipped: 1,
      refundOnly: 2,
      usedAfterDestroyed: 1,
    };

    const snapshots = [
      {
        cutoffTime: dayjs('2024-09-24T06:00:00.000Z'),
        ...mockData,
      },
      {
        cutoffTime: dayjs('2024-09-24T07:00:00.000Z'),
        ...mockData,
      },
      {
        cutoffTime: dayjs('2024-09-25T06:00:00.000Z'),
        ...mockData,
      },
      {
        cutoffTime: dayjs('2024-09-25T07:00:00.000Z'),
        ...mockData,
      },
    ];

    await stockHourlySnapshotModel.insertMany(snapshots);
  };

  it('should be defined', () => {
    expect(workService).toBeDefined();
  });

  it('should count snapshot', async () => {
    await createSnapshots();
    const ret = await workService.countStockHourlySnapshot({
      cutoffTime_gte: dayjs('2024-09-24').startOf('day').toISOString(),
      cutoffTime_lte: dayjs('2024-09-24').endOf('day').toISOString(),
    });

    expect(ret).toBe(2);
  });

  it('should list snapshot', async () => {
    await createSnapshots();
    const ret = await workService.listStockHourlySnapshot({
      cutoffTime_gte: dayjs('2024-09-24').startOf('day').toISOString(),
      cutoffTime_lte: dayjs('2024-09-24').endOf('day').toISOString(),
    });

    expect(ret).toHaveLength(2);
  });

  it('should get stock stats', async () => {
    await createDevices();
    await createSnapshots();

    const ret = await workService.getStockStats({
      startTime: dayjs('2024-09-24').startOf('day').toISOString(),
      endTime: dayjs('2024-09-25').endOf('day').toISOString(),
    });

    expect(ret.total).toMatchObject({
      availableStock: 1,
      toBeDestroyed: 1,
      destroyed: 3,
      toBeReceived: 1,
      abnormalShipped: 1,
      toBeShipped: 1,
      refundOnly: 2,
      usedAfterDestroyed: 1,
    });

    expect(ret.trend).toHaveLength(2);
    expect(ret.trend[0].timePoint).toBe('2024-09-24');
    expect(ret.trend[1].timePoint).toBe('2024-09-25');
  });

  it('should generate stock agg', async () => {
    await createDevices();
    const result = await workService.generateStockHourlyAgg();

    expect(result.availableStock).toBe(1);
    expect(result.toBeDestroyed).toBe(1);
    expect(result.destroyed).toBe(3);
    expect(result.toBeReceived).toBe(1);
    expect(result.abnormalShipped).toBe(1);
    expect(result.toBeShipped).toBe(1);
    expect(result.refundOnly).toBe(2);
    expect(result.usedAfterDestroyed).toBe(1);
  });

  describe('show list stock items', () => {
    const _limit = 10;
    const _offset = 0;

    const mockData = async () => {
      const getRandomCountUniqStrings = (count): string[] => {
        const uniqueStrings = new Set<string>();

        while (uniqueStrings.size < count) {
          const randomString = faker.string.alphanumeric(10); // 生成 10 个随机字符的字符串
          uniqueStrings.add(randomString); // Set 自动处理重复值
        }

        return [...uniqueStrings]; // 转换为数组
      };

      const snList = getRandomCountUniqStrings(100);
      const skuList = getRandomCountUniqStrings(100);
      const sellers = Array.from({ length: 10 }, (_, i) => ({
        _id: new ObjectId().toString(),
        sellerName: faker.string.alpha(5),
        sellerNo: i + 1,
      }));

      await deviceSellerModel.insertMany(sellers);
      const sellerIds = sellers.map((v) => v._id);

      const resellers = Array.from({ length: 10 }, (_, i) => ({
        _id: new ObjectId().toString(),
        name: faker.string.alpha(5),
        bu: (i + 1).toString(),
      }));
      await resellerModel.insertMany(resellers);
      const resellersIds = resellers.map((v) => v._id);

      const devices = Array.from({ length: 100 }, (_, i) => {
        return {
          sn: snList[i],
          sku: skuList[i],
          bu: (i + 1).toString(),
          eid: (i + 1).toString(),
          mfrWeek: (i + 1).toString(),
          seller: new Types.ObjectId(
            sellerIds[faker.number.int({ min: 0, max: sellerIds.length - 1 })],
          ),
          status: faker.helpers.arrayElement(Object.values(DeviceStatus)),
          activateIp: faker.internet.ipv4(),
          stockState: {
            status: faker.helpers.arrayElement(
              Object.values(DeviceStockStatus),
            ),
            outboundType: faker.helpers.arrayElement(
              Object.values(StockTxnOutboundType),
            ),
            lastStockTxn: new ObjectId().toString(),
            reseller: new Types.ObjectId(
              resellersIds[
                faker.number.int({ min: 0, max: resellersIds.length - 1 })
              ],
            ),
            updateAt: faker.date.recent().toISOString(),
          },
          statusUpdateAt: faker.date.recent().toISOString(),
          abnormalStates: faker.helpers.arrayElements(
            Object.values(DeviceAbnormalState),
            {
              min: 1,
              max: 4,
            },
          ),
        };
      });
      const mfrWeeks = devices.map((v) => v.mfrWeek);
      await deviceModel.insertMany(devices);
      return {
        devices,
        snList,
        skuList,
        sellerIds,
        sellers,
        resellersIds,
        resellers,
        mfrWeeks,
      };
    };
    const filter = (
      { devices, sellers, resellers },
      query: ListStockItemQuery,
    ) => {
      const {
        sn,
        sku,
        mfrWeek,
        status,
        'stockState.status': stockStatus,
        'stockState.reseller': reseller,
        _sort,
        _limit = 10,
        _offset = 0,
        abnormalStates,
      } = query;
      let expectData = devices
        .filter((v) => {
          if (sn && !sn.includes(v.sn)) {
            return false;
          }

          if (sku && !sku.includes(v.sku)) {
            return false;
          }

          if (mfrWeek && !mfrWeek.includes(v.mfrWeek)) {
            return false;
          }

          if (status && !status.includes(v.status)) {
            return false;
          }

          if (stockStatus && !stockStatus.includes(v.stockState.status)) {
            return false;
          }

          if (
            reseller &&
            !reseller.includes(v.stockState.reseller.toString())
          ) {
            return false;
          }

          if (
            abnormalStates &&
            !abnormalStates.some((type) => v.abnormalStates.includes(type))
          ) {
            return false;
          }

          return true;
        })
        .map((v) => {
          const {
            sn,
            sku,
            mfrWeek,
            seller,
            status,
            stockState,
            statusUpdateAt,
            activateIp,
            abnormalStates,
          } = v;
          const {
            status: stockStatus,
            outboundType,
            reseller,
            updateAt,
          } = stockState;
          return {
            sn,
            sku,
            sellerName: seller
              ? sellers.find((v) => v._id === seller.toString()).sellerName
              : undefined,
            mfrWeek,
            status,
            statusUpdateAt: new Date(statusUpdateAt),
            stockResellerName: reseller
              ? resellers.find((v) => v._id === reseller.toString()).name
              : undefined,
            stockStatus,
            stockStatusUpdateAt: new Date(updateAt),
            stockOutboundType: outboundType,
            activateIp: activateIp,
            abnormalStates,
          };
        });

      if (_sort) {
        const order = _sort.startsWith('-') ? -1 : 1;
        const orderBy = order > 0 ? _sort : _sort.slice(1);
        // 'statusUpdateAt', 'stockStatusUpdateAt'
        expectData = expectData.sort((a, b) => {
          if (orderBy === 'statusUpdateAt') {
            return (
              (a.statusUpdateAt.getTime() - b.statusUpdateAt.getTime()) * order
            );
          } else {
            return (
              (a.stockStatusUpdateAt.getTime() -
                b.stockStatusUpdateAt.getTime()) *
              order
            );
          }
        });
      }

      expectData = expectData.slice(_offset, _offset + _limit);
      return expectData;
    };

    it('should return filtered stock items by sn', async () => {
      const { devices, snList, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(snList, { min: 1, max: 5 });
      const query = {
        sn: querySn,
        _limit,
        _offset,
        _sort: 'statusUpdateAt',
      };

      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by sku', async () => {
      const { devices, skuList, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(skuList, { min: 1, max: 5 });
      const query = {
        sku: querySn,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by mfrWeek', async () => {
      const { devices, mfrWeeks, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(mfrWeeks, { min: 1, max: 5 });
      const query = {
        mfrWeek: querySn,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by status', async () => {
      const { devices, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(Object.keys(DeviceStatus), {
        min: 1,
        max: Object.keys(DeviceStatus).length,
      });
      const query = {
        status: querySn,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by stock status', async () => {
      const { devices, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(
        Object.keys(DeviceStockStatus),
        {
          min: 1,
          max: Object.keys(DeviceStockStatus).length,
        },
      );
      const query = {
        'stockState.status': querySn,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by stock reseller', async () => {
      const { devices, sellers, resellers } = await mockData();
      const querySn = faker.helpers.arrayElements(
        resellers.map((v) => v._id),
        {
          min: 1,
          max: resellers.length,
        },
      );
      const query = {
        'stockState.reseller': querySn,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return sorted stock items', async () => {
      const { devices, sellers, resellers } = await mockData();
      const sortBy = ['statusUpdateAt', 'stockState.updateAt'][
        faker.number.int({ min: 0, max: 1 })
      ];
      const order = faker.datatype.boolean() ? '' : '-';
      const _sort = order + sortBy;
      const query = {
        _sort,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);
      expect(result).toEqual(expectData);
    });

    it('should return filtered stock items by abnormal state', async () => {
      const { devices, sellers, resellers } = await mockData();
      const states = Object.values(DeviceAbnormalState);
      const queryAbState = faker.helpers.arrayElements(states, {
        min: 1,
        max: 4,
      });
      const query = {
        abnormalStates: queryAbState,
        _limit,
        _offset,
      };
      const result = await workService.listStockItem(query);
      const expectData = filter({ devices, sellers, resellers }, query);

      expect(result).toEqual(expectData);
    });
  });

  it('should get work info by sn', async () => {
    const sn = '1234';
    const result = await workService.getWorkSnInfoAIot(sn);
    const {
      firstSeenAt: activateAt,
      firstSeenIp: activateIp,
      lastSeenAt,
      lastSeenIp,
    } = mockGearInfo;
    expect(result).toEqual({
      activateAt,
      activateIp,
      lastSeenAt,
      lastSeenIp,
      state: mockGearStateResult,
    });
  });

  it('should get device by sn', async () => {
    const sn = '4G089T0002BY027F';

    const workInfo = await workService.getWorkSnInfo(sn);

    expect(workInfo).toMatchObject({
      sn: '4G089T0002BY027F',
      seriesNo: 1,
      mfrNo: 1,
      sellerNo: 1,
      year: 2024,
      week: 11,
    });
  });

  it('should get work pms info by sn', async () => {
    const seriesData = {
      seriesName: 'series-1',
      seriesNo: 1,
      bu: 'bu-1',
    };
    const series = await deviceSeriesModel.create(seriesData);

    const mfrData = {
      mfrName: 'mfr-1',
      mfrNo: 1,
    };
    const mfr = await deviceMfrModel.create(mfrData);

    const sellerData = {
      sellerName: 'seller-1',
      sellerNo: 1,
    };

    const seller = await deviceSellerModel.create(sellerData);

    const productData = {
      name: 'product-1',
      sku: 'sku-1',
      picture: 'picture-1',
    };

    await productService.create(productData);

    const deviceData = {
      eid: 'eid-1',
      name: 'name-1',
      sn: 'sn-1',
      sku: 'sku-1',
      mfr: mfr.id,
      mfrWeek: 'mfrWeek-1',
      seller: seller.id,
      series: series.id,
      status: DeviceStatus.WAITING,
      stockState: {
        status: DeviceStockStatus.IN_STOCK,
        outboundType: StockTxnOutboundType.RETAIL,
      },
      abnormalStates: [DeviceAbnormalState.ABNORMAL_SHIPPING],
    };

    await deviceModel.create(deviceData);

    const result = await workService.getWorkSnInfoPms('sn-1');

    expect(result).toMatchObject({
      sku: deviceData.sku,
      seriesName: seriesData.seriesName,
      mfrName: mfrData.mfrName,
      sellerName: sellerData.sellerName,
      status: deviceData.status,
      stockStatus: deviceData.stockState.status,
      outboundType: deviceData.stockState.outboundType,
      abnormalStates: deviceData.abnormalStates,
    });
  });

  it('should get work pay system info by sn', async () => {
    // getVirtualDeviceBySn: jest.fn().mockResolvedValue({
    //   data: getVirtualDeviceBySn,
    // }),

    const mockVirtualDevice = getVirtualDeviceBySn;
    const mockUser = getUser;
    const { count } = countVirtualDevices;
    const { count: gearCount } = countProjectGears;
    const { gtmLabels, expireAt } = getMembershipByUser;
    const result = await workService.getWorkSnInfoPal('sn-1');

    expect(result).toEqual({
      virtualDevice: {
        characterType: mockVirtualDevice.character.type,
        characterName: mockVirtualDevice.name,
        bindAt: mockVirtualDevice.bindAt,
        createAt: mockVirtualDevice.createAt,
        updateAt: mockVirtualDevice.updateAt,
        hasKidInfo: Boolean(mockVirtualDevice.child),
        voicer: mockVirtualDevice.character.voice.voicer,
        presetPromptsNum: mockVirtualDevice.presetPrompts.length,
        hasPrompt: Boolean(mockVirtualDevice.prompt),
      },
      user: {
        createAt: mockUser.createAt,
        phone: maskPhoneNumber(mockUser.phone),
        dialingPrefix: mockUser.dialingPrefix,
        registerIp: mockUser.registerIp,
        idVerified: Boolean(mockUser.identity.verified),
        vdTtl: count,
        deviceTtl: gearCount,
        gtmLabels: gtmLabels,
        expireAt: expireAt,
      },
    });
  });

  it('should get work pay payments by sn', async () => {
    const payments = listPayments;
    const { list, count } = await workService.listWorkSnInfoPalPayments('sn-1');
    expect(count).toBe(10);
    expect(list).toEqual(
      payments.map((payment) => {
        return {
          planType: payment?.subscription?.plan?.type,
          planName: payment?.subscription?.plan?.name,
          createAt: payment.createAt,
          expireAtAfterPurchase: JSON.parse(payment.data).expireAtAfterPurchase,
        };
      }),
    );
  });

  it('should get work pay device log by sn', async () => {
    const deviceLogs = listDeviceLogs;
    const { list, count } = await workService.listWrokSnInfoPalDeviceLogs('2');
    expect(count).toBe(10);
    expect(list).toEqual(
      deviceLogs.map((deviceLog) => {
        return {
          createAt: deviceLog.createAt,
          type: deviceLog.type,
          payload: deviceLog.payload,
        };
      }),
    );
  });
});

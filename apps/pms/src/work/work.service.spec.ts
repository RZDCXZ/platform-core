import { faker } from '@faker-js/faker';
import {
  getGearState,
  getProjectGearBySn,
  countProjectGears as countProjectGearsFn,
} from '@haivivi/aiot-sdk-ts-fetch';
import { getUser as getAuthUser } from '@haivivi/auth-sdk-ts-fetch';
import {
  getMembershipByUser as getMembershipByUserFn,
  getVirtualDeviceBySn as getVirtualDeviceBySnFn,
  countVirtualDevices as countVirtualDevicesFn,
  listDeviceLogs as listDeviceLogsFn,
  listPayments as listPaymentsFn,
} from '@haivivi/pal-sdk-ts-fetch';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { maskPhoneNumber } from '@repo/ts-utils/helpers';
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
import { Product, ProductSchema, ProductService } from 'src/product';
import { Reseller, ResellerSchema } from 'src/reseller';
import { StockTxn, StockTxnOutboundType, StockTxnSchema } from 'src/stock-txn';

import { ListStockItemQuery } from './dto/list-stock-item.dto';
import { GearState } from './entities/gear-state.entity';
import { GearStats } from './entities/gear-stats.entity';
import { WorkService } from './work.service';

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
jest.mock('@haivivi/auth-sdk-ts-fetch', () => ({
  getUser: jest.fn(),
}));
jest.mock('@haivivi/aiot-sdk-ts-fetch', () => ({
  getProjectGearBySn: jest.fn(),
  getGearState: jest.fn(),
  countProjectGears: jest.fn(),
}));
jest.mock('@haivivi/pal-sdk-ts-fetch', () => ({
  getMembershipByUser: jest.fn(),
  getVirtualDeviceBySn: jest.fn(),
  countVirtualDevices: jest.fn(),
  listDeviceLogs: jest.fn(),
  listPayments: jest.fn(),
}));

describe('WorkService', () => {
  let mongoConnection: Connection;
  let deviceModel: Model<Device>;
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

  it('should be defined', () => {
    expect(workService).toBeDefined();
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

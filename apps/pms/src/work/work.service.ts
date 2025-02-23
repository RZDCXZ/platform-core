import {
  countProjectGears,
  Gear,
  getGearState,
  getProjectGearBySn,
} from '@haivivi/aiot-sdk-ts-fetch';
import { getUser } from '@haivivi/auth-sdk-ts-fetch';
import {
  countVirtualDevices,
  DeviceLog,
  getMembershipByUser,
  getVirtualDeviceBySn,
  listDeviceLogs,
  ListDeviceLogsData,
  listPayments,
  ListPaymentsData,
  Payment,
} from '@haivivi/pal-sdk-ts-fetch';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import dayjs from '@repo/ts-utils/dayjs';
import { maskPhoneNumber } from '@repo/ts-utils/helpers';
import { Model } from 'mongoose';

import { errCodes } from 'src/common';
import { settings } from 'src/config';
import {
  Device,
  DeviceDocument,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { SerialNumber } from 'src/device-gen-record/utilities/sn';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { ProductService } from 'src/product';

import { CreateStockHourlySnapshotDto } from './dto/create-stock-hourly-snapshot.dto';
import { WorkPalPaymentsQuery } from './dto/list-pal-payments.dto';
import { ListStockHourlySnapshotQuery } from './dto/list-stock-hourly-snapshot.dto';
import { ListStockItemQuery } from './dto/list-stock-item.dto';
import { StockStatsQuery } from './dto/stock-stats.dto';
import {
  StockHourlySnapshot,
  StockHourlySnapshotDocument,
} from './entities/stock-hourly-snapshot.entity';
import { StockItem } from './entities/stock-item.entity';
import { StockStatsResult } from './entities/stock-stats.entity';
import { WorkAIotInfo } from './entities/work-aiot-info';
import { WorkPalDeviceLog } from './entities/work-pal-device-log';
import { WorkPalInfo } from './entities/work-pal-info';
import { WorkPalPayment } from './entities/work-pal-payment';
import { WorkPmsInfo } from './entities/work-pms-info';
import { WorkSnInfoResult } from './entities/work-sn-info-result';

export type ListPalResult<T> = {
  list: T[];
  count: number;
};

@Injectable()
export class WorkService {
  constructor(
    @InjectModel(StockHourlySnapshot.name)
    private readonly stockHourlySnapshotModel: Model<StockHourlySnapshotDocument>,
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
    private readonly productService: ProductService,
  ) {}

  // 统计库存状态快照数量
  countStockHourlySnapshot(
    query: ListStockHourlySnapshotQuery,
  ): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.stockHourlySnapshotModel.countDocuments(filter).exec();
  }
  // 查询库存状态快照列表
  listStockHourlySnapshot(
    query: ListStockHourlySnapshotQuery,
  ): Promise<StockHourlySnapshotDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.stockHourlySnapshotModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  // 创建库存状态快照，用于mock
  createStockHourlySnapshot(
    dto: CreateStockHourlySnapshotDto,
  ): Promise<StockHourlySnapshotDocument> {
    const created = new this.stockHourlySnapshotModel(dto);
    return created.save();
  }

  // 定时任务，每小时生成并保存库存状态快照数据
  @Cron(CronExpression.EVERY_HOUR)
  async generateStockHourlySnapshotData() {
    const now = dayjs(new Date()).startOf('hour').toDate();
    const total = await this.generateStockHourlyAgg();

    // upsert
    await this.stockHourlySnapshotModel.findOneAndUpdate(
      {
        cutoffTime: now,
      },
      {
        cutoffTime: now,
        ...total,
      },
      {
        upsert: true,
        new: true,
      },
    );
  }

  async getStockStats(query: StockStatsQuery): Promise<StockStatsResult> {
    const ret: StockStatsResult = {
      total: {
        availableStock: 0,
        toBeDestroyed: 0,
        destroyed: 0,
        toBeReceived: 0,
        abnormalShipped: 0,
        toBeShipped: 0,
        refundOnly: 0,
        usedAfterDestroyed: 0,
      },
      trend: [],
    };

    // 统计当前
    ret.total = await this.generateStockHourlyAgg();

    // 统计trend
    const {
      timezone = 'UTC',
      startTime = dayjs.tz(dayjs(), timezone).format('YYYY-MM-DD'),
      endTime = dayjs.tz(dayjs(), timezone).format('YYYY-MM-DD'),
    } = query;

    const startTimeUTC = dayjs.tz(startTime, timezone).startOf('day').toDate();
    const endTimeUTC = dayjs.tz(endTime, timezone).endOf('day').toDate();

    // 需要查询 stock hourly snapshot 表每日的最后一条记录
    const aggRet = await this.stockHourlySnapshotModel.aggregate([
      {
        $match: {
          cutoffTime: {
            $gte: startTimeUTC,
            $lte: endTimeUTC,
          },
        },
      },
      // 排序保证找到最后一条记录
      {
        $sort: {
          cutoffTime: 1,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d', // 只需要 YYYY-MM-DD 格式
              date: '$cutoffTime',
              timezone, // 使用传入的时区来格式化日期
            },
          },
          lastRecord: { $last: '$$ROOT' }, // 获取每一天的最后一条记录
        },
      },
      {
        $replaceRoot: {
          newRoot: '$lastRecord', // 将每个文档的结构扁平化
        },
      },
      // 排序保证返回的是日期是正序
      {
        $sort: {
          cutoffTime: 1,
        },
      },
      {
        $project: {
          timePoint: {
            $dateToString: {
              format: '%Y-%m-%d', // 直接使用 YYYY-MM-DD 作为 timePoint
              date: '$cutoffTime',
              timezone, // 同样使用时区来确保日期正确
            },
          },
          availableStock: 1,
          toBeDestroyed: 1,
          destroyed: 1,
          toBeReceived: 1,
          abnormalShipped: 1,
          toBeShipped: 1,
          refundOnly: 1,
          usedAfterDestroyed: 1,
          _id: 0,
        },
      },
    ]);

    ret.trend = aggRet;

    return ret;
  }

  /**
   * 统计库存
   * @param end 结束时间
   */
  async generateStockHourlyAgg() {
    const aggRet = await this.deviceModel.aggregate([
      {
        $project: {
          status: 1,
          lastSeenAt: 1,
          destroyAt: 1,
          stockStatus: '$stockState.status',
        },
      },
      {
        $group: {
          _id: { status: '$status', stockStatus: '$stockStatus' },
          count: { $sum: 1 },
          usedAfterDestroyed: {
            $sum: {
              $function: {
                body: `function (status, lastSeenAt, destroyAt) {
                    if (status !== '${DeviceStatus.DESTROYED}') return 0;
                    if (!destroyAt) return 0;
                    return lastSeenAt > destroyAt ? 1 : 0;
                  }`,
                args: ['$status', '$lastSeenAt', '$destroyAt'],
                lang: 'js',
              },
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          // 可销售数量：数值取自销售状态中的可销售（WAITING）+IN_STOCK
          availableStock: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.WAITING] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.IN_STOCK] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 待销毁数量：数值取自销售状态中的待销毁（RETURNED）+IN_STOCK
          toBeDestroyed: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.RETURNED] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.IN_STOCK] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 已经销毁数量：数值取自销售状态中的已销毁（DESTROYED）
          destroyed: {
            $sum: {
              $cond: [
                { $eq: ['$_id.status', DeviceStatus.DESTROYED] },
                '$count',
                0,
              ],
            },
          },
          // 待收货数量：数值取自销售状态中的已退款（RETURNED） + STOCK_OUT
          toBeReceived: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.RETURNED] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.STOCK_OUT] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 异常出货数量：数值取自有“异常类型”的物理设备（WAITING）+STOCK_OUT
          abnormalShipped: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.WAITING] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.STOCK_OUT] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 待发货数量：数值取自销售状态中的已售出（SHIPPED）+IN_STOCK
          toBeShipped: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.SHIPPED] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.IN_STOCK] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 仅退款数量：数值取自销售状态中的已销毁（DESTROYED）+STOCK_OUT
          refundOnly: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$_id.status', DeviceStatus.DESTROYED] },
                    { $eq: ['$_id.stockStatus', DeviceStockStatus.STOCK_OUT] },
                  ],
                },
                '$count',
                0,
              ],
            },
          },
          // 销毁后仍在使用数量：数值取自lastSeenAt>destroyAt
          usedAfterDestroyed: { $sum: '$usedAfterDestroyed' },
        },
      },
    ]);
    const total = aggRet[0];
    delete total._id;
    return total;
  }

  async countStockItem(query: ListStockItemQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceModel.countDocuments(filter).exec();
  }
  async listStockItem(query: ListStockItemQuery): Promise<StockItem[]> {
    const { filter, sort, limit = 10, offset = 0 } = buildMongooseQuery(query);
    const result = await this.deviceModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
    return result.map((v) => {
      const {
        sn,
        sku,
        mfrWeek,
        seller,
        status,
        activateIp,
        stockState,
        statusUpdateAt,
        abnormalStates,
        salesOrderNo,
      } = v;

      return {
        sn,
        sku,
        sellerName: seller?.sellerName || '',
        mfrWeek,
        status,
        statusUpdateAt,
        stockResellerName: stockState?.reseller?.name || '',
        stockStatus: stockState?.status,
        stockStatusUpdateAt: stockState?.updateAt,
        stockOutboundType: stockState?.outboundType,
        activateIp: activateIp,
        abnormalStates,
        salesOrderNo,
      };
    });
  }

  async getWorkSnInfo(sn: string): Promise<WorkSnInfoResult> {
    try {
      const serialNumber = SerialNumber.decodeSn(sn);

      return {
        sn,
        seriesNo: serialNumber.model,
        mfrNo: serialNumber.manufacturer,
        sellerNo: serialNumber.salesChannel,
        year: serialNumber.year,
        week: serialNumber.week,
      };
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by sn ${sn} not found.`,
        details: [
          {
            message: `Device by sn ${sn} not found.`,
            field: 'sn',
          },
        ],
      });
    }
  }

  async getWorkSnInfoAIot(sn: string): Promise<WorkAIotInfo> {
    const projectKeyOrId = settings.aiot.project.key;
    const gearResp = await getProjectGearBySn({
      path: {
        projectKeyOrId,
      },
      body: {
        sn,
      },
    });

    const gear = gearResp.data as Gear;
    const {
      firstSeenAt: activateAt,
      firstSeenIp: activateIp,
      lastSeenAt,
      lastSeenIp,
      id: gearId,
    } = gear;
    const stateResp = await getGearState({
      path: {
        gearId,
        projectKeyOrId,
      },
    });
    const state = stateResp.data;
    return { activateAt, activateIp, lastSeenAt, lastSeenIp, state };
  }

  async getWorkSnInfoPms(sn: string): Promise<WorkPmsInfo> {
    const device = await this.deviceModel.findOne({ sn }).exec();
    if (!device) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by sn ${sn} not found.`,
        details: [
          {
            message: `Device by sn ${sn} not found.`,
            field: 'sn',
          },
        ],
      });
    }

    const product = await this.productService.getBySku(device.sku);
    return {
      sku: device.sku,
      productPicture: product?.picture,
      seriesName: device.series?.seriesName || '',
      mfrName: device.mfr?.mfrName || '',
      sellerName: device.seller?.sellerName || '',
      status: device.status,
      stockStatus: device.stockState?.status,
      outboundType: device.stockState?.outboundType,
      abnormalStates: device.abnormalStates,
    };
  }
  async listWorkSnInfoPalPayments(
    sn: string,
    query?: WorkPalPaymentsQuery,
  ): Promise<ListPalResult<WorkPalPayment>> {
    const { data: vDevice } = await getVirtualDeviceBySn({ path: { sn } });
    const {
      data: payments,
      response: { headers },
    } = await listPayments({
      query: {
        uid: vDevice.uid,
        ...query,
      },
    } as ListPaymentsData);

    const count = Number(headers.get('x-total-count'));
    return {
      list: payments.map((payment: Payment) => {
        let expireAtAfterPurchase = '';
        try {
          const payloadData = JSON.parse(payment?.data);
          expireAtAfterPurchase = payloadData?.expireAtAfterPurchase;
        } catch (err) {}
        return {
          planType:
            payment?.subscription?.plan?.type || payment?.order?.plan?.type,
          planName:
            payment?.subscription?.plan?.name || payment?.order?.plan?.name,
          createAt: payment.createAt,
          expireAtAfterPurchase,
        };
      }),
      count,
    };
  }
  async listWrokSnInfoPalDeviceLogs(
    sn: string,
    query?: WorkPalPaymentsQuery,
  ): Promise<ListPalResult<WorkPalDeviceLog>> {
    const projectKeyOrId = settings.aiot.project.key;

    const { data: projectGear } = await getProjectGearBySn({
      path: {
        projectKeyOrId,
      },
      body: {
        sn,
      },
    });
    const {
      data: deviceLogs,
      response: { headers },
    } = await listDeviceLogs({
      query: {
        gearIds: [projectGear.id],
        ...query,
      },
    } as ListDeviceLogsData);
    const count = Number(headers.get('x-total-count'));
    return {
      list: deviceLogs.map((deviceLog: DeviceLog) => {
        let payload = deviceLog.payload;

        try {
          // 将 payload 解析为对象，只截取 text 字段的前 20 个字符
          const parsedPayload = JSON.parse(payload);
          const text = parsedPayload.text;
          if (text && text.length > 20) {
            // 截取前 20 个字符，并重新构造为 JSON 字符串
            parsedPayload.text = text.substring(0, 20) + '...';
            payload = JSON.stringify(parsedPayload);
          }
        } catch (error) {
          // 解析失败时，保留原始 payload 字符串
        }

        return {
          createAt: deviceLog.createAt,
          type: deviceLog.type,
          payload, // 保持 payload 作为字符串
        };
      }),
      count,
    };
  }

  /**
   * PAL系统信息查询接口
   * @param sn
   */
  async getWorkSnInfoPal(sn: string): Promise<WorkPalInfo> {
    const { data: vDevice } = await getVirtualDeviceBySn({ path: { sn } });
    const { data: user } = await getUser({
      path: {
        userId: vDevice.uid,
      },
    });
    const projectKeyOrId = settings.aiot.project.key;

    const [
      { data: countVirtualDevicesData },
      { data: countGearsData },
      { data: memberInfo },
    ] = await Promise.all([
      countVirtualDevices({ path: { uid: user.id } }),
      countProjectGears({ path: { bindTo: user.id, projectKeyOrId } }),
      getMembershipByUser({ body: { uid: user.id } }),
    ]);
    return {
      virtualDevice: {
        characterType: vDevice?.character?.type,
        characterName: vDevice.name || vDevice?.character?.name,
        bindAt: vDevice.bindAt,
        createAt: vDevice.createAt,
        updateAt: vDevice.updateAt,
        hasKidInfo: Boolean(vDevice.child),
        voicer: vDevice?.character?.voice?.voicer,
        presetPromptsNum: vDevice.presetPrompts.length,
        hasPrompt: Boolean(vDevice.prompt),
      },
      user: {
        createAt: user.createAt,
        phone: maskPhoneNumber(user.phone),
        dialingPrefix: user.dialingPrefix,
        registerIp: user.registerIp,
        idVerified: Boolean(user?.identity?.verified),
        vdTtl: countVirtualDevicesData.count,
        deviceTtl: countGearsData.count,
        gtmLabels: memberInfo.gtmLabels,
        expireAt: memberInfo.expireAt,
      },
    };
  }
}

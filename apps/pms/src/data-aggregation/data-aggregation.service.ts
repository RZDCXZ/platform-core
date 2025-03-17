import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import dayjs from '@repo/ts-utils/dayjs';
import { Model } from 'mongoose';

import {
  Device,
  DeviceDocument,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { DeviceMfr, DeviceMfrDoc } from 'src/device-mfr';
import { DeviceSeller } from 'src/device-seller';
import { DeviceSeries } from 'src/device-series';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateStockSnapshotDto } from './dto/create-stock-snapshot.dto';
import { ListStockSnapshotQuery } from './dto/list-stock-snapshot.query.dto';
import { StockSnapshotDailyTimelineQuery } from './dto/stock-snapshot-daily-timeline.query.dto';
import { UpdateStockSnapshotDto } from './dto/update-stock-snapshot.dto';
import { StockTrend } from './entities/stock-snapshot-daily-timeline.result.entity';
import {
  StockSnapshot,
  StockSnapshotDocument,
} from './entities/stock-snapshot.entity';

@Injectable()
export class DataAggregationService {
  constructor(
    @InjectModel(StockSnapshot.name)
    private readonly stockSnapshotModel: Model<StockSnapshotDocument>,
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(DeviceMfr.name)
    private readonly deviceMfrModel: Model<DeviceMfrDoc>,
    @InjectModel(DeviceSeller.name)
    private readonly deviceSellerModel: Model<DeviceSeller>,
    @InjectModel(DeviceSeries.name)
    private readonly deviceSeriesModel: Model<DeviceSeries>,
  ) {}

  // 定时任务，每小时生成并保存库存状态快照数据
  @Cron(CronExpression.EVERY_HOUR)
  async takeStockSnapshot(
    shouldAggregate = true,
    shouldSaveDB = true,
  ): Promise<StockTrend> {
    const now = dayjs(new Date()).startOf('hour').toDate();
    const snapshots = await this.generateStockAgg();

    if (shouldSaveDB) {
      const ops = snapshots.map((v) => {
        const { mfrNo, IotNo, sellerNo, seriesNo, sku, reseller } = v;
        return {
          updateOne: {
            filter: {
              cutoffTime: now,
              mfrNo,
              IotNo,
              sellerNo,
              seriesNo,
              sku,
              reseller,
            },
            update: {
              $set: {
                cutoffTime: now,
                ...v,
              },
            },
            upsert: true,
          },
        };
      });
      ops.length && (await this.stockSnapshotModel.bulkWrite(ops));
    }

    if (shouldAggregate) {
      // 聚合所有快照数据
      const aggregated = snapshots.reduce(
        (acc, curr) => ({
          cutoffTime: now,
          availableStock: acc.availableStock + curr.availableStock,
          toBeDestroyed: acc.toBeDestroyed + curr.toBeDestroyed,
          destroyed: acc.destroyed + curr.destroyed,
          toBeReceived: acc.toBeReceived + curr.toBeReceived,
          abnormalShipped: acc.abnormalShipped + curr.abnormalShipped,
          toBeShipped: acc.toBeShipped + curr.toBeShipped,
          refundOnly: acc.refundOnly + curr.refundOnly,
          usedAfterDestroyed: acc.usedAfterDestroyed + curr.usedAfterDestroyed,
        }),
        {
          cutoffTime: now,
          availableStock: 0,
          toBeDestroyed: 0,
          destroyed: 0,
          toBeReceived: 0,
          abnormalShipped: 0,
          toBeShipped: 0,
          refundOnly: 0,
          usedAfterDestroyed: 0,
        },
      );

      return aggregated;
    }
  }

  /**
   * 统计库存
   * @param end 结束时间
   */
  async generateStockAgg(): Promise<StockSnapshotDocument[]> {
    const aggRet = await this.deviceModel.aggregate([
      {
        $addFields: {
          mfrId: { $toObjectId: '$mfr' },
          sellerId: { $toObjectId: '$seller' },
          seriesId: { $toObjectId: '$series' },
        },
      },
      {
        $project: {
          status: 1,
          lastSeenAt: 1,
          destroyAt: 1,
          stockStatus: '$stockState.status',
          mfr: '$mfrId',
          mfrWeek: 1,
          seller: '$sellerId',
          series: '$seriesId',
          sku: 1,
          reseller: '$stockState.reseller',
        },
      },
      {
        $lookup: {
          from: this.deviceMfrModel.collection.name,
          localField: 'mfr',
          foreignField: '_id',
          as: 'mfrInfo',
        },
      },
      {
        $unwind: '$mfrInfo',
      },
      {
        $lookup: {
          from: this.deviceSellerModel.collection.name,
          localField: 'seller',
          foreignField: '_id',
          as: 'sellerInfo',
        },
      },
      {
        $unwind: '$sellerInfo',
      },
      {
        $lookup: {
          from: this.deviceSeriesModel.collection.name,
          localField: 'series',
          foreignField: '_id',
          as: 'seriesInfo',
        },
      },
      {
        $unwind: '$seriesInfo',
      },
      {
        $group: {
          _id: {
            status: '$status',
            stockStatus: '$stockStatus',
            mfrNo: '$mfrInfo.mfrNo',
            IotNo: '$mfrWeek',
            sellerNo: '$sellerInfo.sellerNo',
            seriesNo: '$seriesInfo.seriesNo',
            sku: '$sku',
            reseller: '$reseller',
          },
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
          _id: {
            mfrNo: '$_id.mfrNo',
            IotNo: '$_id.IotNo',
            sellerNo: '$_id.sellerNo',
            seriesNo: '$_id.seriesNo',
            sku: '$_id.sku',
            reseller: '$_id.reseller',
          },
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
          // 异常出货数量：数值取自有"异常类型"的物理设备（WAITING）+STOCK_OUT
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
      {
        $project: {
          _id: 0,
          mfrNo: '$_id.mfrNo',
          IotNo: '$_id.IotNo',
          sellerNo: '$_id.sellerNo',
          seriesNo: '$_id.seriesNo',
          sku: '$_id.sku',
          reseller: '$_id.reseller',
          availableStock: 1,
          toBeDestroyed: 1,
          destroyed: 1,
          toBeReceived: 1,
          abnormalShipped: 1,
          toBeShipped: 1,
          refundOnly: 1,
          usedAfterDestroyed: 1,
        },
      },
    ]);
    return aggRet;
  }

  async getStockSnapshotDailyTimeline(
    query: StockSnapshotDailyTimelineQuery,
  ): Promise<StockTrend[]> {
    const {
      timezone = 'UTC',
      startTime = dayjs.tz(dayjs(), timezone).format('YYYY-MM-DD'),
      endTime = dayjs.tz(dayjs(), timezone).format('YYYY-MM-DD'),
      ...restQuery
    } = query;
    const { filter } = buildMongooseQuery(restQuery);

    const startTimeUTC = dayjs.tz(startTime, timezone).startOf('day').toDate();
    const endTimeUTC = dayjs.tz(endTime, timezone).endOf('day').toDate();

    const result = await this.stockSnapshotModel.aggregate([
      // 1. 应用基础过滤条件和时间范围筛选
      {
        $match: {
          ...filter,
          cutoffTime: {
            $gte: startTimeUTC,
            $lte: endTimeUTC,
          },
        },
      },
      // 2. 并行处理每日数据和最近数据
      {
        $facet: {
          // 2.1 处理查询时间范围内的每日数据
          dailyData: [
            // 2.1.1 按天分组，获取每天最早时间点的数据
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$cutoffTime',
                    timezone,
                  },
                },
                cutoffTime: { $min: '$cutoffTime' }, // 取每天最早的时间点
                records: {
                  $push: '$$ROOT', // 保存该天所有原始记录
                },
              },
            },
            // 2.1.2 添加降序排序
            {
              $sort: {
                _id: -1, // 按日期降序排序
              },
            },
          ],
          // 2.2 获取最近的记录时间点
          latestTime: [
            { $sort: { cutoffTime: -1 } }, // 按时间倒序
            { $limit: 1 }, // 取第一条
            { $project: { cutoffTime: 1 } }, // 只保留时间字段
          ],
        },
      },
      // 3. 合并最近数据和每日数据
      {
        $project: {
          allData: {
            $concatArrays: [
              // 合并两个数组：最新时间点的数据和每日数据
              {
                $cond: {
                  // 条件判断：是否需要添加最新时间点的数据
                  if: {
                    $gt: [
                      // 判断最新时间点是否比查询范围内的最新时间更晚
                      { $first: '$latestTime.cutoffTime' }, // 获取最新时间点
                      { $max: '$dailyData.cutoffTime' }, // 获取查询范围内最新时间
                    ],
                  },
                  then: [
                    // 如果最新时间点更晚，则添加最新时间点的数据
                    {
                      $let: {
                        // 使用let定义临时变量
                        vars: {
                          latestTime: { $first: '$latestTime.cutoffTime' }, // 存储最新时间点
                          matchingRecords: {
                            // 从第一天(最新的一天)的记录中筛选匹配最新时间点的记录
                            $filter: {
                              input: { $first: '$dailyData.records' }, // 获取按日期降序排序后的第一天记录
                              as: 'record',
                              cond: {
                                // 筛选条件：记录的时间点等于最新时间点
                                $eq: [
                                  '$$record.cutoffTime',
                                  { $first: '$latestTime.cutoffTime' },
                                ],
                              },
                            },
                          },
                        },
                        in: {
                          // 构造最新时间点的数据结构
                          cutoffTime: '$$latestTime',
                          records: '$$matchingRecords',
                        },
                      },
                    },
                  ],
                  else: [], // 如果最新时间点不比查询范围更晚，则不添加额外数据
                },
              },
              {
                $map: {
                  // 处理每日数据
                  input: '$dailyData',
                  as: 'daily',
                  in: {
                    // 为每一天构造数据结构
                    cutoffTime: '$$daily.cutoffTime', // 使用该天的时间点
                    records: {
                      // 筛选该天时间点对应的记录
                      $filter: {
                        input: '$$daily.records',
                        as: 'record',
                        cond: {
                          $eq: ['$$record.cutoffTime', '$$daily.cutoffTime'],
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      },
      // 4. 展开合并后的数据数组
      { $unwind: '$allData' },
      // 5. 准备聚合计算
      {
        $project: {
          cutoffTime: '$allData.cutoffTime',
          records: '$allData.records',
        },
      },
      // 6. 执行聚合计算：计算各个字段的总和
      {
        $project: {
          cutoffTime: 1,
          // 计算每个字段的总和
          availableStock: { $sum: '$records.availableStock' },
          toBeDestroyed: { $sum: '$records.toBeDestroyed' },
          destroyed: { $sum: '$records.destroyed' },
          toBeReceived: { $sum: '$records.toBeReceived' },
          abnormalShipped: { $sum: '$records.abnormalShipped' },
          toBeShipped: { $sum: '$records.toBeShipped' },
          refundOnly: { $sum: '$records.refundOnly' },
          usedAfterDestroyed: { $sum: '$records.usedAfterDestroyed' },
        },
      },
    ]);

    // 处理非零点数据
    const processedResult: StockTrend[] = [];

    for (let i = 0; i < result.length; i++) {
      const record = result[i];
      const time = dayjs.tz(record.cutoffTime, timezone);

      // 保留最近和最晚的记录
      if (i === 0 || i === result.length - 1) {
        processedResult.push(record);
        continue;
      }

      // 检查是否为当地时区的0点数据
      if (time.hour() === 0 && time.minute() === 0) {
        processedResult.push(record);
        continue;
      }

      // 1. 先找到前一个时间点
      const [prevTimeDoc] = await this.stockSnapshotModel.aggregate([
        {
          $match: {
            ...filter,
            cutoffTime: { $lt: record.cutoffTime },
          },
        },
        {
          $group: {
            _id: '$cutoffTime',
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 1 },
      ]);

      if (prevTimeDoc) {
        // 2. 用找到的时间点去聚合该时间点的所有数据
        const [prevResult] = await this.stockSnapshotModel.aggregate([
          {
            $match: {
              ...filter,
              cutoffTime: prevTimeDoc._id,
            },
          },
          {
            $group: {
              _id: null,
              cutoffTime: { $first: '$cutoffTime' },
              availableStock: { $sum: '$availableStock' },
              toBeDestroyed: { $sum: '$toBeDestroyed' },
              destroyed: { $sum: '$destroyed' },
              toBeReceived: { $sum: '$toBeReceived' },
              abnormalShipped: { $sum: '$abnormalShipped' },
              toBeShipped: { $sum: '$toBeShipped' },
              refundOnly: { $sum: '$refundOnly' },
              usedAfterDestroyed: { $sum: '$usedAfterDestroyed' },
            },
          },
        ]);

        if (prevResult) {
          // 计算线性插值
          const interpolated = this.calculateInterpolatedValues(
            prevResult,
            record,
            time.startOf('day').toDate(),
          );
          processedResult.push(interpolated);
        } else {
          // 如果找不到前一时间点的聚合数据，使用当前记录作为0点数据
          const zeroHourRecord = {
            ...record,
            cutoffTime: time.startOf('day').toDate(),
          };
          processedResult.push(zeroHourRecord);
        }
      } else {
        // 如果找不到前一个时间点，使用当前记录作为0点数据
        const zeroHourRecord = {
          ...record,
          cutoffTime: time.startOf('day').toDate(),
        };
        processedResult.push(zeroHourRecord);
      }
    }

    return processedResult;
  }

  private calculateInterpolatedValues(
    prev: StockTrend,
    next: StockTrend,
    targetTime: Date,
  ): StockTrend {
    const fields = Object.keys(prev) as Array<keyof StockTrend>;

    // 创建基础对象，使用 prev 作为模板
    const interpolated = fields.reduce((acc, field) => {
      if (field === 'cutoffTime') {
        acc[field] = targetTime;
      } else {
        acc[field] = 0;
      }
      return acc;
    }, {} as StockTrend);

    // 计算插值
    fields.forEach((field) => {
      if (field !== 'cutoffTime') {
        interpolated[field] = Math.round((prev[field] + next[field]) / 2);
      }
    });

    return interpolated;
  }

  // 创建快照
  async createStockSnapshot(
    createDto: CreateStockSnapshotDto,
  ): Promise<StockSnapshotDocument> {
    const snapshot = new this.stockSnapshotModel(createDto);
    return snapshot.save();
  }

  // 获取所有快照
  async listStockSnapshot(
    query: ListStockSnapshotQuery,
  ): Promise<StockSnapshotDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.stockSnapshotModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async countStockSnapshot(query: ListStockSnapshotQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.stockSnapshotModel.countDocuments(filter).exec();
  }

  // 获取单个快照
  async getStockSnapshot(id: string): Promise<StockSnapshotDocument> {
    return await this.stockSnapshotModel.findById(id).exec();
  }

  // 更新快照
  async updateStockSnapshot(
    id: string,
    updateDto: UpdateStockSnapshotDto,
  ): Promise<StockSnapshotDocument> {
    return await this.stockSnapshotModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  // 删除快照
  async deleteStockSnapshot(id: string): Promise<void> {
    await this.stockSnapshotModel.findByIdAndDelete(id).exec();
  }
}

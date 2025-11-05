import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isArray } from "lodash";
import { Model } from "mongoose";

import { Character } from "src/character";
import { dayjs } from "src/lib/dayjs";

import { CharRankQuery } from "./dto/char-rank.dto";
import { CharStatsQuery } from "./dto/char-stats.dto";
import { DailyTimelineQuery } from "./dto/daily-timeline.dto";
import { HourlyTimelineQuery } from "./dto/hourly-timeline.dto";
import { WeeklyTimelineQuery } from "./dto/weekly-timeline.dto";
import { CharRankResult } from "./entities/char-rank.result.entity";
import { DailyTimelineResult } from "./entities/daily-timeline.result.entity";
import { GearAggResult } from "./entities/gear-agg-result.entiry";
import { HourlyAggResult } from "./entities/hourly-agg-result.entity";
import {
  HourlyAggregation,
  HourlyAggregationType,
} from "./entities/hourly-aggregation.entity";
import { HourlyTimelineResult } from "./entities/hourly-timeline.result.entity";
import { WeeklyTimelineAggResult } from "./entities/weekly-timeline.result.entity";

@Injectable()
export class DataAggAggregationService implements OnModuleInit {
  private readonly logger = new Logger(DataAggAggregationService.name);

  constructor(
    @InjectModel(HourlyAggregation.name)
    private readonly hourlyAggregationModel: Model<HourlyAggregation>,
    @InjectModel(Character.name)
    private readonly characterModel: Model<Character>,
  ) {}

  async onModuleInit() {
    try {
      // 确保索引在模块初始化时自动创建
      await this.hourlyAggregationModel.ensureIndexes();
      this.logger.log("Database indexes synchronized successfully");
    } catch (error) {
      this.logger.error("Failed to ensure indexes on module init:", error);
    }
  }

  /**
   * 构建查询参数
   */
  buildFilter(
    dto: {
      unit: "d" | "h" | "w";
    } & CharStatsQuery &
      DailyTimelineQuery &
      HourlyTimelineQuery &
      WeeklyTimelineQuery,
  ): {
    hourlyEventMatch: Record<string, any>;
    gearActiveMatch: Record<string, any>;
  } {
    const {
      unit,
      startTime,
      endTime,
      timezone,
      characterId,
      chatTopicId,
      series,
      userScopes,
    } = dto;

    // 按照复合索引的字段顺序构建查询条件以优化性能
    // 索引顺序: startTime, type, characterId, chatTopicId, userScope, series
    const hourlyEventMatch: Record<string, any> = {};
    const gearActiveMatch: Record<string, any> = {};

    // 时间条件 (startTime 在复合索引的第一位)
    if (startTime) {
      const startTimeUTC = dayjs.tz(startTime, timezone).toDate();
      hourlyEventMatch.startTime = { $gte: startTimeUTC };
    }
    if (endTime && unit !== "w") {
      const endTimeUTC = dayjs.tz(endTime, timezone).endOf(unit).toDate();
      hourlyEventMatch.endTime = { $lte: endTimeUTC };
      // 每个日期分组需要获取之前的所有数据，过滤条件只过滤结束日期之前的数据
      gearActiveMatch.endTime = { $lte: endTimeUTC };
    }

    // 按照周统计的话，直接用日期结束的那天
    if (endTime && unit === "w") {
      const endTimeUTC = dayjs.tz(endTime, timezone).endOf("d").toDate();
      hourlyEventMatch.endTime = { $lte: endTimeUTC };
      // 每个日期分组需要获取之前的所有数据，过滤条件只过滤结束日期之前的数据
      gearActiveMatch.endTime = { $lte: endTimeUTC };
    }

    // 按照复合索引顺序添加其他字段以优化查询性能
    if (characterId) {
      hourlyEventMatch.characterId = characterId;
    }

    if (chatTopicId) {
      hourlyEventMatch.chatTopicId = chatTopicId;
    }

    if (userScopes) {
      const userScopeQuery = isArray(userScopes)
        ? { $in: userScopes }
        : userScopes;
      hourlyEventMatch.userScope = userScopeQuery;
      gearActiveMatch.userScope = userScopeQuery;
    }

    if (series) {
      const seriesQuery = isArray(series) ? { $in: series } : series;
      hourlyEventMatch.series = seriesQuery;
      gearActiveMatch.series = seriesQuery;
    }

    return {
      hourlyEventMatch,
      gearActiveMatch,
    };
  }

  // 获取角色状态统计数据
  async getCharStats(query: CharStatsQuery) {
    const { timezone = "UTC" } = query;
    const { hourlyEventMatch } = this.buildFilter({
      ...query,
      timezone,
      unit: "d",
    });
    const result = await this.hourlyAggregationModel
      .aggregate<{
        characterId: string;
        dailyOnlineDevicesAgg: number;
        dailyHumanWordsAgg: number;
        dailyAIWordsAgg: number;
        dailyConversationCountAgg: number;
      }>([
        {
          $match: {
            ...hourlyEventMatch,
            type: HourlyAggregationType.HOURLY_EVENT,
          },
        },
        {
          // 先按照characterId和date分组，之后计算characterId每天的平均值
          $group: {
            _id: {
              characterId: "$characterId",
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$startTime",
                  timezone,
                },
              },
            },
            onlineDevices: { $push: "$onlineDevices" },
            dailyHumanInputWords: { $sum: "$humanInputWordsTotal" },
            dailyAIOutputWords: { $sum: "$aiOutputWordsTotal" },
            dailyConversationCount: { $sum: "$conversationCount" },
          },
        },
        {
          // 处理在线设备数据
          $project: {
            _id: "$_id",
            dailyOnlineDevices: {
              $size: {
                $reduce: {
                  input: { $concatArrays: "$onlineDevices" },
                  initialValue: [],
                  in: { $setUnion: ["$$value", "$$this"] },
                },
              },
            },
            dailyHumanInputWords: "$dailyHumanInputWords",
            dailyAIOutputWords: "$dailyAIOutputWords",
            dailyConversationCount: "$dailyConversationCount",
          },
        },
        {
          $group: {
            _id: "$_id.characterId",
            dailyOnlineDevices: { $avg: "$dailyOnlineDevices" },
            dailyHumanInputWords: { $avg: "$dailyHumanInputWords" },
            dailyAIOutputWords: { $avg: "$dailyAIOutputWords" },
            dailyConversationCount: { $avg: "$dailyConversationCount" },
          },
        },
        {
          $project: {
            characterId: "$_id",
            dailyHumanWordsAgg: "$dailyHumanInputWords",
            dailyAIWordsAgg: "$dailyAIOutputWords",
            dailyOnlineDevicesAgg: "$dailyOnlineDevices",
            dailyConversationCountAgg: "$dailyConversationCount",
          },
        },
      ])
      .exec();

    return result
      .map(
        ({
          characterId,
          dailyOnlineDevicesAgg,
          dailyHumanWordsAgg,
          dailyAIWordsAgg,
          dailyConversationCountAgg,
        }) => {
          const dailySessionsPerDeviceAgg = dailyOnlineDevicesAgg
            ? +(dailyConversationCountAgg / dailyOnlineDevicesAgg).toFixed(0)
            : 0;
          return {
            characterId,
            dailyConversationCountAgg: +dailyConversationCountAgg.toFixed(0),
            dailyOnlineDevicesAgg: +dailyOnlineDevicesAgg.toFixed(0),
            dailySessionsPerDeviceAgg,
            dailyHumanWordsAgg: +dailyHumanWordsAgg.toFixed(0),
            dailyAIWordsAgg: +dailyAIWordsAgg.toFixed(0),
          };
        },
      )
      .sort((a, b) => b.dailyConversationCountAgg - a.dailyConversationCountAgg)
      .map((data, index) => ({
        ...data,
        rank: index + 1,
      }));
  }

  // 获取角色排名
  async getCharRank(query: CharRankQuery): Promise<CharRankResult[]> {
    const match = {};
    if (query.series) {
      match["series"] = isArray(query.series)
        ? { $in: query.series }
        : query.series;
    }
    const result = await this.characterModel
      .aggregate([
        {
          $match: match,
        },
        {
          $sort: { deviceNum: -1 }, // 按 deviceNum 降序排序
        },
        {
          $group: {
            _id: null,
            totalDeviceNum: { $sum: "$deviceNum" }, // 计算总数
            characters: {
              $push: {
                id: "$_id",
                name: "$name",
                deviceNum: "$deviceNum",
              },
            },
          },
        },
        { $unwind: "$characters" }, // 拆解数组元素
        {
          $project: {
            characterId: "$characters.id",
            characterName: "$characters.name",
            deviceNum: "$characters.deviceNum",
            totalDeviceNum: 1,
          },
        },
      ])
      .exec();

    return result.map((data, index) => ({
      rank: index + 1,
      characterId: data.characterId.toString(),
      characterName: data.characterName,
      deviceNum: data.deviceNum,
      deviceRatio: data.totalDeviceNum
        ? +((data.deviceNum / data.totalDeviceNum) * 100).toFixed(2)
        : 0,
    }));
  }

  /**
   * 构建时序图查询结果
   */
  buildTimelineResult(
    hourlyData: HourlyAggResult[],
    gearData: GearAggResult[],
  ) {
    const characterDataMap = new Map(hourlyData.map((v) => [v.startTime, v]));
    const gearDataMap = new Map(gearData.map((v) => [v.startTime, v]));
    // 获取有数据的日期并排序
    const dates = [
      ...new Set([...characterDataMap.keys(), ...gearDataMap.keys()]),
    ].sort((a, b) => dayjs(a).diff(dayjs(b)));
    const items: {
      date: string;
      onlineDevicesCount: number;
      humanInputWordsTotal: number;
      aiOutputWordsTotal: number;
      activatedDevicesCount: number;
      averageConversationRounds: number;
      totalActivatedDevices: number;
      onlineRate: number;
    }[] = [];
    for (const date of dates) {
      const {
        onlineDevicesCount = 0,
        humanInputWordsTotal = 0,
        aiOutputWordsTotal = 0,
        conversationCount = 0,
      } = characterDataMap.get(date) || {};
      const { activatedDevicesCount = 0, totalActivatedDevices = 0 } =
        gearDataMap.get(date) || {};
      const data = {
        onlineDevicesCount,
        humanInputWordsTotal,
        aiOutputWordsTotal,
        activatedDevicesCount,
        averageConversationRounds: onlineDevicesCount
          ? +(conversationCount / onlineDevicesCount).toFixed(0)
          : 0,
        totalActivatedDevices,
        onlineRate: totalActivatedDevices
          ? +((onlineDevicesCount / totalActivatedDevices) * 100).toFixed(2)
          : 0,
        date,
      };
      items.push(data);
    }
    return items;
  }

  /**
   * 统计每小时的状态数据 - 优化版本
   * 使用更高效的聚合管道，但保持结果一致性
   */
  async aggregateHourlyEvent({
    hourlyEventMatch,
    timezone,
    format,
  }): Promise<HourlyAggResult[]> {
    // 尝试使用优化的聚合查询，如果失败则回退到原始版本
    try {
      return await this.aggregateHourlyEventOptimized({
        hourlyEventMatch,
        timezone,
        format,
      });
    } catch (error) {
      this.logger.warn("Optimized aggregation failed, falling back to original:", error);
      return await this.aggregateHourlyEventOriginal({
        hourlyEventMatch,
        timezone,
        format,
      });
    }
  }

  /**
   * 优化的聚合查询
   */
  private async aggregateHourlyEventOptimized({
    hourlyEventMatch,
    timezone,
    format,
  }): Promise<HourlyAggResult[]> {
    const startTime = Date.now();

    // 按照复合索引的顺序重新排列匹配条件，优化查询性能
    const matchStage = {
      type: HourlyAggregationType.HOURLY_EVENT,
      ...hourlyEventMatch,
    };

    try {
      const hourlyEventData = await this.hourlyAggregationModel
        .aggregate<HourlyAggResult>([
          {
            $match: matchStage,
          },
          // 早期投影，只选择需要的字段减少内存使用
          {
            $project: {
              startTime: 1,
              humanInputWordsTotal: 1,
              aiOutputWordsTotal: 1,
              conversationCount: 1,
              onlineDevices: 1,
            },
          },
          // 使用单次 group 替代复杂的 facet 操作
          {
            $group: {
              _id: {
                $dateToString: {
                  format,
                  date: "$startTime",
                  timezone,
                },
              },
              humanInputWordsTotal: { $sum: "$humanInputWordsTotal" },
              aiOutputWordsTotal: { $sum: "$aiOutputWordsTotal" },
              conversationCount: { $sum: "$conversationCount" },
              // 使用 $addToSet 在单次遍历中计算唯一设备
              allOnlineDevices: {
                $push: {
                  $cond: {
                    if: { $isArray: "$onlineDevices" },
                    then: "$onlineDevices",
                    else: []
                  }
                }
              },
            },
          },
          // 计算唯一设备数
          {
            $project: {
              startTime: "$_id",
              humanInputWordsTotal: 1,
              aiOutputWordsTotal: 1,
              conversationCount: 1,
              onlineDevicesCount: {
                $size: {
                  $setUnion: {
                    $reduce: {
                      input: "$allOnlineDevices",
                      initialValue: [],
                      in: { $concatArrays: ["$$value", "$$this"] }
                    }
                  }
                }
              },
              _id: 0,
            },
          },
          {
            $sort: { startTime: 1 }
          }
        ])
        .allowDiskUse(true)
        .exec();

      const executionTime = Date.now() - startTime;
      if (executionTime > 1000) {
        this.logger.warn(`Slow optimized aggregation detected: ${executionTime}ms`);
      }

      return hourlyEventData;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.logger.error(`Optimized aggregation failed after ${executionTime}ms:`, error);
      throw error;
    }
  }

  /**
   * 原始的聚合查询 - 作为备份，确保结果一致性
   */
  private async aggregateHourlyEventOriginal({
    hourlyEventMatch,
    timezone,
    format,
  }): Promise<HourlyAggResult[]> {
    const hourlyEventData = await this.hourlyAggregationModel
      .aggregate<HourlyAggResult>([
        {
          $match: {
            ...hourlyEventMatch,
            type: HourlyAggregationType.HOURLY_EVENT,
          },
        },
        // 分两条并行路径处理
        {
          $facet: {
            // 计算常规聚合值
            aggregations: [
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format,
                      date: "$startTime",
                      timezone,
                    },
                  },
                  humanInputWordsTotal: { $sum: "$humanInputWordsTotal" },
                  aiOutputWordsTotal: { $sum: "$aiOutputWordsTotal" },
                  conversationCount: { $sum: "$conversationCount" },
                },
              },
            ],
            // 处理唯一设备计数
            deviceCounts: [
              { $unwind: "$onlineDevices" },
              // 按日期和设备ID分组去重
              {
                $group: {
                  _id: {
                    date: {
                      $dateToString: {
                        format,
                        date: "$startTime",
                        timezone,
                      },
                    },
                    device: "$onlineDevices",
                  },
                },
              },
              // 按日期计算唯一设备数
              {
                $group: {
                  _id: "$_id.date",
                  uniqueCount: { $sum: 1 },
                },
              },
            ],
          },
        },
        { $unwind: "$aggregations" },
        {
          $unwind: {
            path: "$deviceCounts",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            $or: [
              // 处理没有设备数据的情况
              { deviceCounts: { $exists: false } },
              {
                $expr: {
                  $eq: ["$aggregations._id", "$deviceCounts._id"],
                },
              },
            ],
          },
        },
        {
          $project: {
            startTime: "$aggregations._id",
            onlineDevicesCount: "$deviceCounts.uniqueCount",
            humanInputWordsTotal: "$aggregations.humanInputWordsTotal",
            aiOutputWordsTotal: "$aggregations.aiOutputWordsTotal",
            conversationCount: "$aggregations.conversationCount",
          },
        },
      ])
      .allowDiskUse(true)
      .exec();
    return hourlyEventData;
  }

  /**
   * 统计设备激活数据 - 优化版本
   */
  async aggregateGearActive({
    gearActiveMatch,
    timezone,
    format,
  }): Promise<GearAggResult[]> {
    // 按照复合索引的顺序重新排列匹配条件，优化查询性能
    const matchStage = {
      type: HourlyAggregationType.GEAR_ACTIVE,
      ...gearActiveMatch,
    };

    const gearData = await this.hourlyAggregationModel
      .aggregate<GearAggResult>([
        {
          $match: matchStage,
        },
        // 早期投影，只选择需要的字段
        {
          $project: {
            startTime: 1,
            activatedDevicesCount: { $ifNull: ["$activatedDevicesCount", 0] },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format,
                date: "$startTime",
                timezone,
              },
            },
            activatedDevicesCount: { $sum: "$activatedDevicesCount" },
          },
        },
        {
          $project: {
            startTime: "$_id",
            activatedDevicesCount: 1,
            _id: 0,
          },
        },
        {
          $sort: { startTime: 1 },
        },
      ])
      .allowDiskUse(true)
      .exec();
    return gearData;
  }

  /**
   * 统计时序图相关数据
   */
  async aggregateTimeline({
    startTime,
    timezone,
    format,
    hourlyEventMatch,
    gearActiveMatch,
  }: {
    startTime?: string;
    timezone?: string;
    format?: string;
    hourlyEventMatch: Record<string, any>;
    gearActiveMatch: Record<string, any>;
  }): Promise<{
    hourlyEventData: HourlyAggResult[];
    gearActiveData: GearAggResult[];
  }> {
    const [hourlyEventData, gearActiveData] = await Promise.all([
      this.aggregateHourlyEvent({
        hourlyEventMatch,
        timezone,
        format,
      }),
      this.aggregateGearActive({
        gearActiveMatch,
        timezone,
        format,
      }),
    ]);

    const gearDataKeys = gearActiveData.map((v) => v.startTime);
    const filteredGearData: GearAggResult[] = [];
    for (const { startTime: s, activatedDevicesCount } of gearActiveData) {
      // 使用字符串比较
      if (startTime && s < startTime) {
        continue;
      }
      const index = gearDataKeys.indexOf(s);
      // 截止日期是startTime + 1d/h，需要包含startTime的数据
      const preData = gearActiveData.slice(0, index + 1);
      const totalActivatedDevices = preData.reduce(
        (a, c) => a + c.activatedDevicesCount,
        0,
      );
      filteredGearData.push({
        startTime: s,
        activatedDevicesCount,
        totalActivatedDevices,
      });
    }
    return {
      hourlyEventData,
      gearActiveData: filteredGearData,
    };
  }

  // 获取以天为单位的时序图数据
  async getDailyTimeline(
    query: DailyTimelineQuery,
  ): Promise<DailyTimelineResult[]> {
    const { timezone = "UTC", startTime } = query;
    const { hourlyEventMatch, gearActiveMatch } = this.buildFilter({
      ...query,
      timezone,
      unit: "d",
    });

    const { hourlyEventData, gearActiveData } = await this.aggregateTimeline({
      startTime,
      timezone,
      format: "%Y-%m-%d",
      hourlyEventMatch,
      gearActiveMatch,
    });

    const items = this.buildTimelineResult(hourlyEventData, gearActiveData);
    return items.map(({ date, ...rest }) => ({
      ...rest,
      cutoffDate: date,
    }));
  }

  // 获取以小时为单位的时序图数据 - 优化版本
  async getHourlyTimeline(
    query: HourlyTimelineQuery,
  ): Promise<HourlyTimelineResult[]> {
    const startTime = Date.now();
    const { timezone = "UTC", startTime: queryStartTime } = query;

    // 优化1: 限制查询时间范围，防止过度查询
    const maxQueryDays = 7; // 限制最大查询天数

    // 修复：正确处理时区
    const queryStart = queryStartTime
      ? dayjs.tz(queryStartTime, timezone)
      : dayjs().tz(timezone).subtract(1, "day");

    const queryEnd = query.endTime
      ? dayjs.tz(query.endTime, timezone)
      : queryStart.add(1, "day");

    // 检查查询范围，避免过大的时间跨度
    const queryDays = queryEnd.diff(queryStart, "day");
    if (queryDays > maxQueryDays) {
      this.logger.warn(`Large time range query detected: ${queryDays} days`);
    }

    const { hourlyEventMatch, gearActiveMatch } = this.buildFilter({
      ...query,
      timezone,
      unit: "h",
    });

    const { hourlyEventData, gearActiveData } = await this.aggregateTimeline({
      startTime: queryStartTime,
      timezone,
      format: "%Y-%m-%d %H",
      hourlyEventMatch,
      gearActiveMatch,
    });

    const items = this.buildTimelineResult(hourlyEventData, gearActiveData);
    const result = items.map(({ date, ...rest }) => ({
      ...rest,
      cutoffTime: date,
    }));

    // 性能监控
    const totalTime = Date.now() - startTime;
    if (totalTime > 500) {
      this.logger.warn("Slow getHourlyTimeline query detected:", {
        totalTime,
        resultCount: result.length,
        queryDays,
        query: {
          characterId: query.characterId,
          chatTopicId: query.chatTopicId,
          timeRange: `${queryStart.format()} - ${queryEnd.format()}`,
        },
      });
    }

    return result;
  }

  async getWeeklyTimeline(
    query: HourlyTimelineQuery,
  ): Promise<WeeklyTimelineAggResult[]> {
    const { timezone = "UTC", startTime, endTime } = query;
    const { hourlyEventMatch, gearActiveMatch } = this.buildFilter({
      ...query,
      timezone,
      unit: "w",
    });

    const { hourlyEventData, gearActiveData } = await this.aggregateTimeline({
      startTime,
      timezone,
      format: "%G-%V",
      hourlyEventMatch,
      gearActiveMatch,
    });

    const items = this.buildTimelineResult(hourlyEventData, gearActiveData);

    const result = items
      .map(({ date, ...rest }) => {
        // date 的格式是 %G-%V, 转换成 Date
        const [yearStr, weekStr] = date.split("-");

        const year = Number(yearStr);
        const week = Number(weekStr);

        const weekStart = dayjs().year(year).isoWeek(week).startOf("isoWeek");

        let begin = weekStart.format("YYYY-MM-DD");
        if (begin > endTime) return null;
        if (startTime) {
          begin = dayjs
            .max(dayjs(begin), dayjs(startTime))
            .format("YYYY-MM-DD");
        }

        let end = weekStart.add(6, "day").format("YYYY-MM-DD");
        if (end < startTime) return null;
        if (endTime) {
          end = dayjs.min(dayjs(end), dayjs(endTime)).format("YYYY-MM-DD");
        }

        return {
          ...rest,
          cutoffTime: `${begin}_${end}`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        const aStart = a.cutoffTime.split("_")[0];
        const bStart = b.cutoffTime.split("_")[0];
        return aStart.localeCompare(bStart);
      });

    return result;
  }
}

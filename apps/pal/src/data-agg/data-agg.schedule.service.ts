import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { groupBy } from "lodash";
import { Model } from "mongoose";

import { settings } from "src/config";
import { DeviceLog, DeviceLogDocument, DeviceLogType } from "src/device-log";
import { SerialNumber } from "src/device-log/utilities/sn";
import { dayjs } from "src/lib/dayjs";

import {
  HourlyAggregation,
  HourlyAggregationDocument,
  HourlyAggregationType,
} from "./entities/hourly-aggregation.entity";

@Injectable()
export class DataAggScheduleService {
  constructor(
    @InjectModel(HourlyAggregation.name)
    private readonly hourlyAggregationModel: Model<HourlyAggregationDocument>,
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
  ) {}

  async hourlyAggregation(startTime?: Date, endTime?: Date) {
    const results: Array<{
      success: boolean;
      errors: string[];
      timestamp: string;
    }> = [];

    if (startTime && endTime) {
      // 如果指定了开始和结束时间，处理该时间范围内的所有整点小时
      let current = dayjs(startTime).startOf("hour");
      const end = dayjs(endTime).startOf("hour");

      while (current.isBefore(end) || current.isSame(end)) {
        const result = await this.aggregateData(current.toDate());
        results.push(result);
        current = current.add(1, "hour");
      }
    } else if (startTime) {
      // 如果只指定了开始时间，只处理该小时
      const hourStart = dayjs(startTime).startOf("hour");
      const result = await this.aggregateData(hourStart.toDate());
      results.push(result);
    } else {
      // 默认行为：处理最近两个整点
      let defaultStartTime = dayjs()
        .subtract(1, "hour")
        .startOf("hour")
        .toDate();
      const result1 = await this.aggregateData(defaultStartTime);
      results.push(result1);

      defaultStartTime = dayjs().subtract(2, "hour").startOf("hour").toDate();
      const result2 = await this.aggregateData(defaultStartTime);
      results.push(result2);
    }

    // 汇总所有结果
    const totalErrors = results.reduce(
      (acc, result) => acc.concat(result.errors),
      [] as string[],
    );
    const successCount = results.filter((result) => result.success).length;

    if (totalErrors.length > 0) {
      console.warn(
        `Hourly aggregation completed: ${successCount}/${results.length} hours processed successfully, ${totalErrors.length} total errors`,
      );
    }

    return {
      success: totalErrors.length === 0,
      processedHours: results.length,
      successfulHours: successCount,
      totalErrors: totalErrors.length,
      results,
    };
  }

  // 生成统计数据
  async aggregateData(startTime: Date) {
    const start = dayjs(startTime).startOf("hour");
    const end = dayjs(startTime).endOf("hour");

    // Aggregating data for hour starting at ${start.toISOString()}

    const errors: string[] = [];

    // 聚合设备日志数据，捕获错误但不中断整个流程
    try {
      await this.aggregateDataFromDeviceLog(start.toDate(), end.toDate());
      // Device log aggregation completed successfully
    } catch (error) {
      const errorMsg = `Failed to aggregate device log data for ${start.toISOString()}: ${(error as Error).message}`;
      console.error(errorMsg);
      errors.push(errorMsg);
    }

    // 聚合AIoT数据，捕获错误但不中断整个流程
    try {
      await this.aggregateDataFromAIot(start.toDate(), end.toDate());
      // AIoT data aggregation completed successfully
    } catch (error) {
      const errorMsg = `Failed to aggregate AIoT data for ${start.toISOString()}: ${(error as Error).message}`;
      console.error(errorMsg);
      errors.push(errorMsg);
    }

    // 如果有错误发生，记录但不抛出异常
    if (errors.length > 0) {
      console.warn(
        `Aggregation completed with ${errors.length} error(s) for ${start.toISOString()}`,
      );
    }

    return {
      success: errors.length === 0,
      errors,
      timestamp: start.toISOString(),
    };
  }

  // 按 userScope、series、character 统计使用情况
  async aggregateDataFromDeviceLog(start: Date, end: Date) {
    const deviceLogResult = await this.deviceLogModel
      .aggregate([
        {
          // 过滤日期范围
          $match: {
            createAt: {
              $gte: start,
              $lte: end,
            },
          },
        },
        {
          // 确保 deviceSeries 始终是一个数组，如果为空则赋值为 []
          $addFields: {
            deviceSeries: {
              $cond: {
                if: { $not: ["$deviceSeries"] },
                then: [], // 设置默认值为空数组
                else: "$deviceSeries",
              },
            },
          },
        },
        {
          // 展开 characterIds 数组，将每个元素分成单独的文档
          $unwind: {
            path: "$characterIds",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // 展开 deviceSeries 数组，将每个元素分成单独的文档
          $unwind: {
            path: "$deviceSeries",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // 展开 chatTopicIds 数组，将每个元素分成单独的文档
          $unwind: {
            path: "$chatTopicIds",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // 按 userScope、characterId、chatTopicId 和 deviceSeries 进行分组，并聚合相关信息
          $group: {
            _id: {
              userScope: "$userScope",
              characterId: "$characterIds",
              deviceSeries: "$deviceSeries",
              chatTopicId: "$chatTopicIds",
            },
            onlineDevices: { $push: "$gearIds" },
            deviceSeriesList: { $push: "$deviceSeries" },
            aiOutputWordsTotal: {
              $sum: {
                $function: {
                  body: `function (str, type) {
                if (type !== 'AITO_OUTPUT_MESSAGE') {
                  return 0;
                }
                const parsed = JSON.parse(str);
                return ((parsed && parsed.text) || '').length;
              }`,
                  args: ["$payload", "$type"],
                  lang: "js",
                },
              },
            },
            humanInputWordsTotal: {
              $sum: {
                $function: {
                  body: `function (str, type) {
                if (type !== 'AIOT_INPUT_MESSAGE') {
                  return 0;
                }
                const parsed = JSON.parse(str);
                return ((parsed && parsed.text) || '').length;
              }`,
                  args: ["$payload", "$type"],
                  lang: "js",
                },
              },
            },
            conversationCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$payload", null] },
                      { $ne: ["$payload", ""] },
                      {
                        $in: [
                          "$type",
                          [
                            DeviceLogType.AIOT_INPUT_MESSAGE,
                            DeviceLogType.AITO_OUTPUT_MESSAGE,
                          ],
                        ],
                      },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
        {
          // 通过 $project 处理最终结果，合并在线设备和设备系列列表并去重
          $project: {
            userScope: "$_id.userScope",
            characterId: "$_id.characterId",
            chatTopicId: "$_id.chatTopicId",
            series: "$_id.deviceSeries",
            onlineDevices: {
              $reduce: {
                input: { $concatArrays: "$onlineDevices" },
                initialValue: [],
                in: { $setUnion: ["$$value", "$$this"] },
              },
            },
            aiOutputWordsTotal: 1,
            humanInputWordsTotal: 1,
            conversationCount: 1,
          },
        },
      ])
      .exec();

    const hourlyAggregationBulkOps = [];
    for (const item of deviceLogResult) {
      const {
        userScope,
        characterId,
        chatTopicId,
        onlineDevices,
        aiOutputWordsTotal,
        humanInputWordsTotal,
        conversationCount,
        series,
      } = item;
      hourlyAggregationBulkOps.push({
        updateOne: {
          filter: {
            userScope,
            characterId,
            chatTopicId,
            series,
            startTime: start,
            type: HourlyAggregationType.HOURLY_EVENT,
          },
          update: {
            userScope,
            characterId,
            chatTopicId,
            startTime: start,
            endTime: end,
            onlineDevicesCount: onlineDevices.length,
            onlineDevices,
            aiOutputWordsTotal,
            humanInputWordsTotal,
            conversationCount,
            series,
            type: HourlyAggregationType.HOURLY_EVENT,
          },
          upsert: true,
        },
      });
    }
    if (hourlyAggregationBulkOps.length) {
      try {
        await this.hourlyAggregationModel.bulkWrite(hourlyAggregationBulkOps, {
          ordered: false, // 设置为无序，即使某些操作失败也会继续执行其他操作
        });
        console.warn(
          `Successfully processed ${hourlyAggregationBulkOps.length} device log aggregation operations`,
        );
      } catch (error: any) {
        // 处理 MongoDB 的 BulkWriteError
        if (error.name === "BulkWriteError" || error.code === 11000) {
          const successCount =
            (error.result?.nInserted || 0) +
            (error.result?.nModified || 0) +
            (error.result?.nUpserted || 0);
          const errorCount = error.writeErrors?.length || 0;
          console.warn(
            `Device log bulk write completed with ${successCount} successful operations and ${errorCount} errors`,
          );

          // 记录具体的错误信息
          if (error.writeErrors) {
            for (const writeError of error.writeErrors.slice(0, 5)) {
              // 只记录前5个错误
              console.error(
                `Device log write error at index ${writeError.index}: ${writeError.errmsg}`,
              );
            }
          }
        } else {
          // 对于其他类型的错误，重新抛出
          throw error;
        }
      }
    }
  }

  // 按 userScope 和 series 统计设备激活数
  async aggregateDataFromAIot(start: Date, end: Date) {
    // TODO 这里可能需要在 aiot 中增加接口
    const resp = await listProjectGears({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
      query: {
        firstSeenAt_gte: start,
        firstSeenAt_lte: end,
        _limit: 1000,
      },
    });
    // 填充 gear 的 series字段
    const gears = resp.data.map((item) => ({
      ...item,
      series: SerialNumber.decodeSn(item.sn).model,
    }));
    const groupedGears = groupBy(
      gears,
      (item) => `${item.userScope}_${item.series}`,
    );

    const gearActiveBulkOps = [];
    for (const key in groupedGears) {
      if (groupedGears.hasOwnProperty(key)) {
        const [userScope, series] = key.split("_");
        const activatedDevicesCount = groupedGears[key].length;
        gearActiveBulkOps.push({
          updateOne: {
            filter: {
              userScope,
              series,
              startTime: start,
              type: HourlyAggregationType.GEAR_ACTIVE,
            },
            update: {
              userScope,
              startTime: start,
              endTime: end,
              activatedDevicesCount,
              series,
              type: HourlyAggregationType.GEAR_ACTIVE,
            },
            upsert: true,
          },
        });
      }
    }

    if (gearActiveBulkOps.length) {
      try {
        await this.hourlyAggregationModel.bulkWrite(gearActiveBulkOps, {
          ordered: false, // 设置为无序，即使某些操作失败也会继续执行其他操作
        });
        console.warn(
          `Successfully processed ${gearActiveBulkOps.length} AIoT aggregation operations`,
        );
      } catch (error: any) {
        // 处理 MongoDB 的 BulkWriteError
        if (error.name === "BulkWriteError" || error.code === 11000) {
          const successCount =
            (error.result?.nInserted || 0) +
            (error.result?.nModified || 0) +
            (error.result?.nUpserted || 0);
          const errorCount = error.writeErrors?.length || 0;
          console.warn(
            `AIoT bulk write completed with ${successCount} successful operations and ${errorCount} errors`,
          );

          // 记录具体的错误信息
          if (error.writeErrors) {
            for (const writeError of error.writeErrors.slice(0, 5)) {
              // 只记录前5个错误
              console.error(
                `AIoT write error at index ${writeError.index}: ${writeError.errmsg}`,
              );
            }
          }
        } else {
          // 对于其他类型的错误，重新抛出
          throw error;
        }
      }
    }
  }
}

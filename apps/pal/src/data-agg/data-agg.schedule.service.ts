import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { lodash } from "@repo/ts-utils/lodash";
import { Model } from "mongoose";

import { settings } from "src/config";
import { DeviceLog, DeviceLogDocument, DeviceLogType } from "src/device-log";
import { SerialNumber } from "src/device-log/utilities/sn";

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

  async hourlyAggregation() {
    // 处理最近两个整点
    let startTime = dayjs().subtract(1, "hour").startOf("hour").toDate();
    await this.aggregateData(startTime);

    startTime = dayjs().subtract(2, "hour").startOf("hour").toDate();
    await this.aggregateData(startTime);
  }

  // 生成统计数据
  async aggregateData(startTime: Date) {
    const start = dayjs(startTime).startOf("hour");
    const end = dayjs(startTime).endOf("hour");

    await this.aggregateDataFromDeviceLog(start.toDate(), end.toDate());

    await this.aggregateDataFromAIot(start.toDate(), end.toDate());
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
      await this.hourlyAggregationModel.bulkWrite(hourlyAggregationBulkOps);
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
    const groupedGears = lodash.groupBy(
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
      await this.hourlyAggregationModel.bulkWrite(gearActiveBulkOps);
    }
  }
}

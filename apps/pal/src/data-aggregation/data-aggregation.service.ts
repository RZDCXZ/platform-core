import { CoreAPIClient as AiotCoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { InjectQueue } from '@nestjs/bull';
import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Queue } from 'bull';
import dayjs from 'dayjs';
import { Model } from 'mongoose';

import {
  Character,
  CharacterDocument,
} from 'src/character/entities/character.entity';
import { settings } from 'src/config';
import {
  DeviceLog,
  DeviceLogDocument,
  DeviceLogService,
  DeviceLogType,
} from 'src/device-log';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CharacterAggResult } from './dto/char-agg-result.dto';
import { CharDailyRankAggQuery } from './dto/char-daily-rank.dto';
import { CreateHourlyCharAggDto } from './dto/create-hourly-character-aggregate.dto';
import { DailyTimelineAggQuery } from './dto/daily-timeline.dto';
import { GearAggResult } from './dto/gear-agg-result.dto';
import { HourlyTimelineAggQuery } from './dto/hourly-timeline.dto';
import { ListHourlyCharAggQuery } from './dto/list-hourly-character-aggregate.dto';
import { CharRankAggResult } from './entities/char-rank.result.entity';
import { DailyTimelineAggResult } from './entities/daily-timeline.result.entity';
import {
  HourlyCharAgg,
  HourlyCharAggDocument,
  HourlyCharAggType,
} from './entities/hourly-character-aggregate.entity';
import { HourlyTimelineAggResult } from './entities/hourly-timeline.result.entity';

@Injectable()
export class DataAggregationService {
  constructor(
    @InjectModel(HourlyCharAgg.name)
    private readonly hourlyCharAggModel: Model<HourlyCharAggDocument>,
    @InjectModel(Character.name)
    private readonly characterModel: Model<CharacterDocument>,
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
    private readonly deviceLogService: DeviceLogService,
    @Inject('AIOT_CLIENT') private readonly aiotClient: AiotCoreAPIClient,
    @InjectQueue('hourly-char-agg-actions')
    private readonly hourlyCharAggActionsQueue: Queue,
  ) {}

  countHourlyCharAgg(query: ListHourlyCharAggQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.hourlyCharAggModel.countDocuments(filter).exec();
  }

  // 查询列表
  async listHourlyCharAgg(
    query: ListHourlyCharAggQuery,
  ): Promise<HourlyCharAggDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.hourlyCharAggModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  // 创建
  async createHourlyCharAgg(
    dto: CreateHourlyCharAggDto,
  ): Promise<HourlyCharAggDocument> {
    const hourlyCharAgg = new this.hourlyCharAggModel(dto);
    return await hourlyCharAgg.save();
  }

  // 清除
  async clearHourlyCharAgg(): Promise<void> {
    await this.hourlyCharAggModel.deleteMany({});
  }

  // upsert
  async upsertHourlyCharAgg(
    dto: CreateHourlyCharAggDto,
  ): Promise<HourlyCharAggDocument> {
    const filter: any = {
      startTime: dto.startTime,
      type: dto.type,
    };
    if (dto.type === HourlyCharAggType.CHARACTER_EVENT) {
      filter.characterId = dto.characterId;
    }
    return this.hourlyCharAggModel.findOneAndUpdate(filter, dto, {
      upsert: true,
      new: true,
    });
  }

  async pushHourlyCharAggTask(startTime: Date) {
    await this.hourlyCharAggActionsQueue.add('agg-hourly-char-action', {
      startTime,
    });
  }

  // 定时任务，在 bin/cron-hourly.js 中调用
  async pushHourlyCharAggTasks() {
    // 处理最近两个整点
    let startTime = dayjs().subtract(1, 'hour').startOf('hour').toDate();
    await this.pushHourlyCharAggTask(startTime);

    startTime = dayjs().subtract(2, 'hour').startOf('hour').toDate();
    await this.pushHourlyCharAggTask(startTime);
  }

  // 获取小时整点, 获取startTime，和 endTime 之间的小时整点数据
  // 12:30 - 14:15, 取 [13:00]
  // 12:00 - 13:59, 取 [12:00,13:00]
  getStartOfHour(startTime: Date, endTime: Date): Date[] {
    const startOfHour = dayjs(startTime).startOf('hour');

    const result: Date[] = [];
    for (
      let start = startOfHour;
      start.isBefore(endTime);
      start = dayjs(start).add(1, 'hour')
    ) {
      const end = dayjs(start).endOf('hour');
      if (
        (start.isAfter(startTime) || start.isSame(startTime)) &&
        (end.isBefore(endTime) || end.isSame(endTime))
      ) {
        result.push(start.toDate());
      }
    }

    return result;
  }

  async generateHourlyCharAggData(startTime: Date) {
    const start = dayjs(startTime).startOf('hour');
    const end = dayjs(startTime).endOf('hour');

    const deviceLogResult = await this.deviceLogModel
      .aggregate([
        {
          $match: {
            createAt: {
              $gte: start.toDate(),
              $lte: end.toDate(),
            },
          },
        },
        {
          $unwind: '$characterIds',
        },
        {
          $group: {
            _id: '$characterIds',
            onlineDevices: { $push: '$gearIds' },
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
                  args: ['$payload', '$type'],
                  lang: 'js',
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
                  args: ['$payload', '$type'],
                  lang: 'js',
                },
              },
            },
            conversationCount: {
              // 统计payload不为空的且type为AIOT_INPUT_MESSAGE或AITO_OUTPUT_MESSAGE的数量
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ['payload', null] },
                      { $ne: ['payload', ''] },
                      {
                        $in: [
                          '$type',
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
          $project: {
            characterId: '$_id',
            onlineDevices: {
              // gearId去重
              $reduce: {
                input: { $concatArrays: '$onlineDevices' },
                initialValue: [],
                in: { $setUnion: ['$$value', '$$this'] },
              },
            },
            aiOutputWordsTotal: '$aiOutputWordsTotal',
            humanInputWordsTotal: '$humanInputWordsTotal',
            conversationCount: '$conversationCount',
          },
        },
      ])
      .exec();

    const hourlyCharAggBulkOps = [];
    for (const item of deviceLogResult) {
      const {
        characterId,
        onlineDevices,
        aiOutputWordsTotal,
        humanInputWordsTotal,
        conversationCount,
      } = item;
      hourlyCharAggBulkOps.push({
        updateOne: {
          filter: {
            characterId: characterId,
            startTime: start.toDate(),
            type: HourlyCharAggType.CHARACTER_EVENT,
          },
          update: {
            startTime: start.toDate(),
            endTime: end.toDate(),
            onlineDevicesCount: onlineDevices.length,
            onlineDevices,
            aiOutputWordsTotal,
            humanInputWordsTotal,
            conversationCount,
            characterId,
            type: HourlyCharAggType.CHARACTER_EVENT,
          },
          upsert: true,
        },
      });
    }
    hourlyCharAggBulkOps.length &&
      (await this.hourlyCharAggModel.bulkWrite(hourlyCharAggBulkOps));

    // gear
    const resp = await this.aiotClient.countProjectGears({
      projectKeyOrId: settings.aiot.project.key,
      firstSeenAt_gte: start.toISOString(),
      firstSeenAt_lte: end.toISOString(),
    });

    // 记录数
    const activatedDevicesCount = resp.data.count;

    // 创建记录
    await this.upsertHourlyCharAgg({
      startTime: start.toDate(),
      endTime: end.toDate(),
      activatedDevicesCount,
      type: HourlyCharAggType.GEAR_ACTIVE,
    });
  }

  async getCharDailyRank(query: CharDailyRankAggQuery) {
    const { timezone = 'UTC', startTime, endTime } = query;
    const characterMatch = {};
    const gearMatch = {};
    if (startTime) {
      const startTimeUTC = dayjs.tz(startTime, timezone).toDate();
      characterMatch['startTime'] = { $gte: startTimeUTC };
    }
    if (endTime) {
      const endTimeUTC = dayjs.tz(endTime, timezone).endOf('d').toDate();
      characterMatch['endTime'] = { $lte: endTimeUTC };
      // 每个日期分组需要获取之前的所有数据，过滤条件只过滤结束日期之前的数据
      gearMatch['endTime'] = { $lte: endTimeUTC };
    }

    const result = await this.hourlyCharAggModel
      .aggregate<{
        characterId: string;
        dailyOnlineDevicesAgg: number;
        dailyHumanWordsAgg: number;
        dailyAIWordsAgg: number;
        dailyConversationCountAgg: number;
      }>([
        {
          $match: {
            ...characterMatch,
            type: HourlyCharAggType.CHARACTER_EVENT,
          },
        },
        {
          // 先按照characterId和date分组，之后计算characterId每天的平均值
          $group: {
            _id: {
              characterId: '$characterId',
              date: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: '$startTime',
                  timezone,
                },
              },
            },
            onlineDevices: { $push: '$onlineDevices' },
            dailyHumanInputWords: { $sum: '$humanInputWordsTotal' },
            dailyAIOutputWords: { $sum: '$aiOutputWordsTotal' },
            dailyConversationCount: { $sum: '$conversationCount' },
          },
        },
        {
          // 处理在线设备数据
          $project: {
            _id: '$_id',
            dailyOnlineDevices: {
              $size: {
                $reduce: {
                  input: { $concatArrays: '$onlineDevices' },
                  initialValue: [],
                  in: { $setUnion: ['$$value', '$$this'] },
                },
              },
            },
            dailyHumanInputWords: '$dailyHumanInputWords',
            dailyAIOutputWords: '$dailyAIOutputWords',
            dailyConversationCount: '$dailyConversationCount',
          },
        },
        {
          $group: {
            _id: '$_id.characterId',
            dailyOnlineDevices: { $avg: '$dailyOnlineDevices' },
            dailyHumanInputWords: { $avg: '$dailyHumanInputWords' },
            dailyAIOutputWords: { $avg: '$dailyAIOutputWords' },
            dailyConversationCount: { $avg: '$dailyConversationCount' },
          },
        },
        {
          $project: {
            characterId: '$_id',
            dailyHumanWordsAgg: '$dailyHumanInputWords',
            dailyAIWordsAgg: '$dailyAIOutputWords',
            dailyOnlineDevicesAgg: '$dailyOnlineDevices',
            dailyConversationCountAgg: '$dailyConversationCount',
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
      .map((data, index) => ({ ...data, rank: index + 1 }));
  }

  async getCharRank(): Promise<CharRankAggResult[]> {
    const result = await this.characterModel
      .aggregate([
        {
          $sort: { deviceNum: -1 }, // 按 deviceNum 降序排序
        },
        {
          $group: {
            _id: null,
            totalDeviceNum: { $sum: '$deviceNum' }, // 计算总数
            characters: {
              $push: {
                id: '$_id',
                name: '$name',
                deviceNum: '$deviceNum',
              },
            },
          },
        },
        { $unwind: '$characters' }, // 拆解数组元素
        {
          $project: {
            characterId: '$characters.id',
            characterName: '$characters.name',
            deviceNum: '$characters.deviceNum',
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
  aggCharacterAndGearByTime(
    characterData: CharacterAggResult[],
    gearData: GearAggResult[],
    unit: 'd' | 'h',
  ) {
    const characterDataMap = new Map(
      characterData.map((v) => [v.startTime, v]),
    );
    const gearDataMap = new Map(gearData.map((v) => [v.startTime, v]));
    // 获取有数据的日期并排序
    const dates = [
      ...new Set([...characterDataMap.keys(), ...gearDataMap.keys()]),
    ].sort((a, b) => dayjs(a).diff(dayjs(b)));
    const items: (DailyTimelineAggResult | HourlyTimelineAggResult)[] = [];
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
      };
      if (unit === 'd') {
        const item: DailyTimelineAggResult = {
          ...data,
          cutoffDate: date,
        };
        items.push(item);
      } else {
        const item: HourlyTimelineAggResult = {
          ...data,
          cutoffTime: date,
        };
        items.push(item);
      }
    }
    return items;
  }

  /**
   * Get AggData from Mongodb
   * @param {object} options
   * @param {string} options.startTime
   * @param {string} options.timezone
   * @param {string} options.format
   * @param {object} options.characterMatch
   * @param {object} options.gearMatch
   * @returns {Promise<{ characterData: CharacterAggResult[], filteredGearData: GearAggResult[] }>}
   */
  async getAggCharAndGearFromMongodb({
    startTime,
    timezone,
    format,
    characterMatch,
    gearMatch,
  }) {
    const [characterData, gearData] = await Promise.all([
      this.hourlyCharAggModel
        .aggregate<CharacterAggResult>([
          {
            $match: {
              ...characterMatch,
              type: HourlyCharAggType.CHARACTER_EVENT,
            },
          },
          {
            $group: {
              _id: { $dateToString: { format, date: '$startTime', timezone } },
              onlineDevices: { $push: '$onlineDevices' },
              humanInputWordsTotal: { $sum: '$humanInputWordsTotal' },
              aiOutputWordsTotal: { $sum: '$aiOutputWordsTotal' },
              conversationCount: { $sum: '$conversationCount' },
            },
          },
          {
            $project: {
              startTime: '$_id',
              onlineDevicesCount: {
                $size: {
                  $reduce: {
                    input: { $concatArrays: '$onlineDevices' },
                    initialValue: [],
                    in: { $setUnion: ['$$value', '$$this'] },
                  },
                },
              },
              humanInputWordsTotal: '$humanInputWordsTotal',
              aiOutputWordsTotal: '$aiOutputWordsTotal',
              conversationCount: { $sum: '$conversationCount' },
            },
          },
        ])
        .exec(),
      this.hourlyCharAggModel
        .aggregate<GearAggResult>([
          {
            $match: { ...gearMatch, type: HourlyCharAggType.GEAR_ACTIVE },
          },
          {
            $group: {
              _id: { $dateToString: { format, date: '$startTime', timezone } },
              activatedDevicesCount: { $sum: '$activatedDevicesCount' },
            },
          },
          {
            $sort: { _id: 1 },
          },
          {
            $project: {
              startTime: '$_id',
              activatedDevicesCount: '$activatedDevicesCount',
            },
          },
        ])
        .exec(),
    ]);

    const gearDataKeys = gearData.map((v) => v.startTime);
    const filteredGearData = [];
    for (const { startTime: s, activatedDevicesCount } of gearData) {
      // 使用字符串比较
      if (startTime && s < startTime) {
        continue;
      }
      const index = gearDataKeys.indexOf(s);
      // 截止日期是startTime + 1d/h，需要包含startTime的数据
      const preData = gearData.slice(0, index + 1);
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
    return { characterData, filteredGearData };
  }

  async getDailyTimeline(query: DailyTimelineAggQuery) {
    const { timezone = 'UTC', startTime, endTime, characterId } = query;
    const characterMatch = {};
    const gearMatch = {};
    if (startTime) {
      const startTimeUTC = dayjs.tz(startTime, timezone).toDate();
      characterMatch['startTime'] = { $gte: startTimeUTC };
    }
    if (endTime) {
      const endTimeUTC = dayjs.tz(endTime, timezone).endOf('d').toDate();
      characterMatch['endTime'] = { $lte: endTimeUTC };
      // 每个日期分组需要获取之前的所有数据，过滤条件只过滤结束日期之前的数据
      gearMatch['endTime'] = { $lte: endTimeUTC };
    }
    if (characterId) {
      characterMatch['characterId'] = characterId;
    }
    const format = '%Y-%m-%d';

    const { characterData, filteredGearData } =
      await this.getAggCharAndGearFromMongodb({
        startTime,
        timezone,
        format,
        characterMatch,
        gearMatch,
      });

    return this.aggCharacterAndGearByTime(characterData, filteredGearData, 'd');
  }

  async getHourlyTimeline(query: HourlyTimelineAggQuery) {
    const { timezone = 'UTC', startTime, endTime } = query;
    const characterMatch = {};
    const gearMatch = {};
    if (startTime) {
      const startTimeUTC = dayjs.tz(startTime, timezone).toDate();
      characterMatch['startTime'] = { $gte: startTimeUTC };
    }
    if (endTime) {
      const endTimeUTC = dayjs.tz(endTime, timezone).endOf('h').toDate();
      characterMatch['endTime'] = { $lte: endTimeUTC };
      // 每个日期分组需要获取之前的所有数据，过滤条件只过滤结束日期之前的数据
      gearMatch['endTime'] = { $lte: endTimeUTC };
    }

    const format = '%Y-%m-%d %H';

    const { characterData, filteredGearData } =
      await this.getAggCharAndGearFromMongodb({
        startTime,
        timezone,
        format,
        characterMatch,
        gearMatch,
      });

    return this.aggCharacterAndGearByTime(characterData, filteredGearData, 'h');
  }
}

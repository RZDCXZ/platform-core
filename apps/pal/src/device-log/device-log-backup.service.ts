import { createHash } from 'crypto';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DeleteResult, Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { sortFilterByIndex } from 'src/lib/sort';

import { ListDeviceLogBackupQuery } from './dto/list-device-log-backup.dto';
import {
  DeviceLogBackup,
  DeviceLogBackupDocument,
  DeviceLogBackupStatus,
} from './entities/device-log-backup.entity';
import {
  DEVICE_LOG_INDEX,
  DeviceLog,
  DeviceLogDocument,
} from './entities/device-log.entity';

@Injectable()
export class DeviceLogBackupService {
  constructor(
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
    @InjectModel(DeviceLogBackup.name)
    private readonly deviceLogBackupModel: Model<DeviceLogBackupDocument>,
  ) {}

  async generate(date: Date): Promise<void> {
    // 1. 获取聚合后的日志备份数据
    const deviceLogs = await this.deviceLogModel.aggregate(
      logBackupPipeline(date),
    );

    if (deviceLogs.length === 0) {
      console.log(`No logs to backup for date: ${date.toISOString()}`);
      return;
    }

    try {
      // 2. 使用 insertMany 批量插入数据
      const backups = deviceLogs.map((log) => {
        const { objectIds, ...rest } = log;
        const key = [
          ...objectIds.map((id) => id.toString()),
          rest.timeRange.start.toISOString(),
          rest.timeRange.end.toISOString(),
        ].join(',');
        return { ...rest, key: createHash('sha256').update(key).digest('hex') };
      });
      await this.deviceLogBackupModel.insertMany(backups, {
        ordered: false,
      });
      console.log(`Successfully backed up ${deviceLogs.length} logs.`);
    } catch (error: any) {
      // 3. 处理重复 key 错误 (E11000)
      if (error.writeErrors) {
        const duplicateCount = error.writeErrors.filter(
          (err) => err.err.code === 11000,
        ).length;
        console.warn(
          `Backup completed with duplicates: ${duplicateCount} duplicate keys skipped.`,
        );
      } else {
        // 其他非预期错误直接抛出
        console.error(`Failed to backup logs: ${error.message}`);
        throw error;
      }
    }
  }

  async count(query: ListDeviceLogBackupQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceLogBackupModel
      .countDocuments(sortFilterByIndex(filter, DEVICE_LOG_INDEX))
      .exec();
  }

  list(query: ListDeviceLogBackupQuery): Promise<DeviceLogBackupDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceLogBackupModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceLogBackupDocument> {
    return this.deviceLogBackupModel.findById(id).exec();
  }

  delete(id: string) {
    return this.deviceLogBackupModel.findByIdAndDelete(id).exec();
  }

  clear(): Promise<DeleteResult> {
    return this.deviceLogBackupModel
      .deleteMany({ status: DeviceLogBackupStatus.OPEN })
      .exec();
  }
}

const logBackupPipeline = (date: Date) => [
  {
    $match: {
      createAt: { $lt: date }, // 过滤出 createAt 小于传入日期的文档
    },
  },
  {
    $addFields: {
      dateOnly: { $dateTrunc: { date: '$createAt', unit: 'day' } },
    },
  },
  {
    $group: {
      _id: {
        date: '$dateOnly',
        source: '$source',
        type: '$type',
        userId: '$userId',
        userScope: '$userScope',
        userIds: '$userIds',
        virtualDeviceIds: '$virtualDeviceIds',
        gearIds: '$gearIds',
        characterIds: '$characterIds',
        reportIds: '$reportIds',
        achievementIds: '$achievementIds',
        achievementTypeIds: '$achievementTypeIds',
        achievementProgressIds: '$achievementProgressIds',
        deviceSeries: '$deviceSeries',
      },
      objectIds: { $push: '$_id' }, // 收集符合条件的 ObjectId
      size: { $sum: 1 },
      minCreateAt: { $min: '$createAt' },
      maxCreateAt: { $max: '$createAt' },
    },
  },
  {
    $project: {
      _id: 0,
      source: '$_id.source',
      type: '$_id.type',
      userId: '$_id.userId',
      userScope: '$_id.userScope',
      userIds: '$_id.userIds',
      virtualDeviceIds: '$_id.virtualDeviceIds',
      gearIds: '$_id.gearIds',
      characterIds: '$_id.characterIds',
      reportIds: '$_id.reportIds',
      achievementIds: '$_id.achievementIds',
      achievementTypeIds: '$_id.achievementTypeIds',
      achievementProgressIds: '$_id.achievementProgressIds',
      deviceSeries: '$_id.deviceSeries',
      size: 1,
      timeRange: {
        start: '$minCreateAt',
        end: '$maxCreateAt',
      },
      status: DeviceLogBackupStatus.OPEN, // 添加 status 字段，值为 'OPEN'
      objectIds: 1, // 收集 ObjectId
    },
  },
];

import { createHash } from "crypto";

import { BadRequestException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { toJsonlines } from "@repo/ts-utils/jsonlines";
import { DeleteResult, Model } from "mongoose";

import { dayjs } from "src/lib/dayjs";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { mutiload } from "src/lib/s3";
import { sortFilterByIndex } from "src/lib/sort";

import { CreateDeviceLogBackupDto } from "./dto/create-device-log-backups.dto";
import { ListDeviceLogBackupQuery } from "./dto/list-device-log-backup.dto";
import {
  DeviceLogBackup,
  DeviceLogBackupDocument,
  DeviceLogBackupStatus,
} from "./entities/device-log-backup.entity";
import {
  DEVICE_LOG_INDEX,
  DeviceLog,
  DeviceLogDocument,
} from "./entities/device-log.entity";

@Injectable()
export class DeviceLogBackupService {
  constructor(
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
    @InjectModel(DeviceLogBackup.name)
    private readonly deviceLogBackupModel: Model<DeviceLogBackupDocument>,
  ) {}

  private generateKey(
    objectIds: string[],
    startTime: Date,
    endTime: Date,
  ): string {
    const key = [
      ...objectIds,
      startTime.toISOString(),
      endTime.toISOString(),
    ].join(",");
    return "v2_" + createHash("md5").update(key).digest("base64url");
  }

  async create(
    dto: CreateDeviceLogBackupDto,
  ): Promise<DeviceLogBackupDocument> {
    const deviceLogs = await this.deviceLogModel
      .find({
        source: dto.source,
        type: dto.type,
        userId: dto.userId,
        ...(dto.userScope && { userScope: dto.userScope }),
        ...(dto.userIds && { userIds: [dto.userIds] }),
        ...(dto.virtualDeviceIds && {
          virtualDeviceIds: [dto.virtualDeviceIds],
        }),
        ...(dto.gearIds && { gearIds: [dto.gearIds] }),
        ...(dto.characterIds && { characterIds: [dto.characterIds] }),
        ...(dto.chatTopicIds && { chatTopicIds: [dto.chatTopicIds] }),
        ...(dto.achievementIds && { achievementIds: [dto.achievementIds] }),
        ...(dto.achievementTypeIds && {
          achievementTypeIds: [dto.achievementTypeIds],
        }),
        ...(dto.achievementProgressIds && {
          achievementProgressIds: [dto.achievementProgressIds],
        }),
        ...(dto.deviceSeries && { deviceSeries: [dto.deviceSeries] }),
        createAt: {
          $gt: dto.start,
          $lte: dto.end,
        },
      })
      .sort({ createdAt: 1 });
    if (!deviceLogs.length) {
      throw new BadRequestException("No device logs found.");
    }
    const objectIds = deviceLogs.map((log) => log._id as string);
    const timeRange = {
      start: deviceLogs[0].createAt,
      end: deviceLogs[deviceLogs.length - 1].createAt,
    };
    const key = this.generateKey(objectIds, timeRange.start, timeRange.end);
    const created = new this.deviceLogBackupModel({
      source: dto.source,
      type: dto.type,
      userId: dto.userId,
      userScope: dto.userScope,
      userIds: [dto.userIds],
      virtualDeviceIds: [dto.virtualDeviceIds],
      gearIds: [dto.gearIds],
      characterIds: [dto.characterIds],
      chatTopicIds: [dto.chatTopicIds],
      achievementIds: [dto.achievementIds],
      achievementTypeIds: [dto.achievementTypeIds],
      achievementProgressIds: [dto.achievementProgressIds],
      deviceSeries: [dto.deviceSeries],
      size: deviceLogs.length,
      key,
      timeRange,
      status: DeviceLogBackupStatus.OPEN,
      logIds: objectIds,
    });
    return created.save();
  }

  async generate(startDate: Date, endDate: Date): Promise<void> {
    const cursor = this.deviceLogModel
      .aggregate(logBackupPipeline(startDate, endDate))
      .cursor({ batchSize: 1000 });

    const batchSize = 1000; // 每次批量插入 1000 条
    let batch: any[] = [];

    for await (const log of cursor) {
      const { objectIds, ...rest } = log;
      batch.push({
        ...log,
        logIds: objectIds,
        key: this.generateKey(
          objectIds,
          rest.timeRange.start,
          rest.timeRange.end,
        ),
      });

      // 批量达到 1000 条，执行 insertMany
      if (batch.length >= batchSize) {
        await this.insertBatch(batch);
        batch = []; // 清空 batch，继续收集新的数据
      }
    }

    // 处理剩余不足 1000 条的数据
    if (batch.length > 0) {
      await this.insertBatch(batch);
    }
  }

  private async insertBatch(batch: any[]): Promise<void> {
    try {
      await this.deviceLogBackupModel.insertMany(batch, { ordered: false });
    } catch (error: any) {
      if (error.writeErrors) {
        const duplicateCount = error.writeErrors.filter(
          (err) => err.err?.code === 11000,
        ).length;
        console.warn(
          `Batch completed with duplicates: ${duplicateCount} duplicate keys skipped.`,
        );
      } else {
        console.error(`Failed to insert batch: ${error.message}`);
        throw error;
      }
    }
  }

  async count(query: ListDeviceLogBackupQuery): Promise<number> {
    const { filter, maxCountLimit } = buildMongooseQuery(query);
    const sortedFilter = sortFilterByIndex(filter, DEVICE_LOG_INDEX);

    if (Object.keys(sortedFilter).length === 0) {
      sortedFilter.createAt = { $lte: dayjs().endOf("day").toDate() };
    }

    const result = await this.deviceLogBackupModel.aggregate([
      { $match: sortedFilter },
      ...(maxCountLimit > 0 ? [{ $limit: maxCountLimit + 1 }] : []),
      { $count: "count" },
    ]);
    return result[0]?.count || 0;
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

  /**
   * 查询出全部记录的 ID （主要用于定时任务中推送队列）
   */
  listAllRecoredWithId(
    query: Omit<ListDeviceLogBackupQuery, "_limit" | "_offset">,
  ): Promise<DeviceLogBackupDocument[]> {
    const { sort, filter } = buildMongooseQuery(query);
    return this.deviceLogBackupModel
      .find(filter)
      .sort(sort)
      .select("_id")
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

  async findDeviceLogByBuckup(
    buckup: DeviceLogBackup,
  ): Promise<DeviceLogDocument[]> {
    const {
      source,
      type,
      userId,
      userScope,
      userIds,
      virtualDeviceIds,
      gearIds,
      characterIds,
      chatTopicIds,
      achievementIds,
      achievementTypeIds,
      achievementProgressIds,
      deviceSeries,
      timeRange,
    } = buckup;

    return await this.deviceLogModel.find({
      source,
      type,
      userId,
      userScope,
      userIds,
      virtualDeviceIds,
      gearIds,
      characterIds,
      chatTopicIds,
      achievementIds,
      achievementTypeIds,
      achievementProgressIds,
      deviceSeries,
      createAt: {
        $gte: timeRange.start,
        $lte: timeRange.end,
      },
    });
  }

  async saveToDisk(
    deviceLogBackupId: string,
  ): Promise<DeviceLogBackupDocument> {
    const deviceLogBackup =
      await this.deviceLogBackupModel.findById(deviceLogBackupId);
    const { key, status } = deviceLogBackup;

    const deviceLogs = await this.findDeviceLogByBuckup(deviceLogBackup);

    if (status === DeviceLogBackupStatus.CLOSE) {
      deviceLogs.length &&
        (await this.deviceLogModel.deleteMany({
          _id: { $in: deviceLogs.map((v) => v._id) },
        }));
      return deviceLogBackup;
    }

    const jsonlData = await toJsonlines(deviceLogs);

    // const md5 = createHash("md5").update(jsonlData).digest("base64");
    try {
      const fileName = `${key}.jsonl`;
      const objName = `device_logs/v1/${fileName}`;

      const res = await mutiload({
        objName,
        file: jsonlData,
        originalname: fileName,
        // md5,
      });

      if (!res.errCode) {
        // 修改状态为CLOSED
        let result = await this.deviceLogBackupModel.findByIdAndUpdate(
          deviceLogBackupId,
          {
            status: DeviceLogBackupStatus.CLOSE,
            remark: "",
          },
          { new: true },
        );

        // 删除对应的deviceLogs
        const { deletedCount } = await this.deviceLogModel.deleteMany({
          _id: { $in: deviceLogs.map((v) => v._id) },
        });
        if (deletedCount !== deviceLogs.length) {
          throw new Error("deviceLogs are not deleted completely");
        }

        // 确保deviceLogs删除之后删除logIds字段
        result = await this.deviceLogBackupModel.findByIdAndUpdate(
          deviceLogBackupId,
          { $unset: { logIds: "" } },
          { new: true },
        );
        return result;
      } else {
        console.error("Filed to save device log to disk", res.error);
        await this.deviceLogBackupModel.findByIdAndUpdate(deviceLogBackupId, {
          remark: JSON.stringify(res.error),
          $inc: { retryCount: 1 },
        });
        throw new BadRequestException(res.error.toString());
      }
    } catch (error) {
      console.error("Filed to save device log to disk", error);
      await this.deviceLogBackupModel.findByIdAndUpdate(deviceLogBackupId, {
        remark: JSON.stringify(error),
        $inc: { retryCount: 1 },
      });
      // @ts-expect-error 历史遗留问题，暂时忽略，不影响业务逻辑
      if (error.response?.status === HttpStatus.BAD_REQUEST) {
        // @ts-expect-error 历史遗留问题，暂时忽略，不影响业务逻辑
        throw new BadRequestException(error.response.data);
      }
      throw error;
    }
  }
}

const logBackupPipeline = (startDate: Date, endDate: Date) => [
  {
    $match: {
      createAt: {
        $gt: startDate,
        $lte: endDate,
      },
    },
  },
  {
    $addFields: {
      dateOnly: {
        $dateTrunc: {
          date: "$createAt",
          unit: "day",
        },
      },
    },
  },
  {
    $group: {
      _id: {
        date: "$dateOnly",
        source: "$source",
        type: "$type",
        userId: "$userId",
        userScope: "$userScope",
        userIds: "$userIds",
        virtualDeviceIds: "$virtualDeviceIds",
        gearIds: "$gearIds",
        characterIds: "$characterIds",
        chatTopicIds: "$chatTopicIds",
        achievementIds: "$achievementIds",
        achievementTypeIds: "$achievementTypeIds",
        achievementProgressIds: "$achievementProgressIds",
        deviceSeries: "$deviceSeries",
        userFigurineTokenIds: "$userFigurineTokenIds",
      },
      objectIds: { $push: "$_id" }, // 收集符合条件的 ObjectId
      size: { $sum: 1 },
      minCreateAt: { $min: "$createAt" },
      maxCreateAt: { $max: "$createAt" },
    },
  },
  {
    $project: {
      _id: 0,
      source: "$_id.source",
      type: "$_id.type",
      userId: "$_id.userId",
      userScope: "$_id.userScope",
      userIds: "$_id.userIds",
      virtualDeviceIds: "$_id.virtualDeviceIds",
      gearIds: "$_id.gearIds",
      characterIds: "$_id.characterIds",
      chatTopicIds: "$_id.chatTopicIds",
      achievementIds: "$_id.achievementIds",
      achievementTypeIds: "$_id.achievementTypeIds",
      achievementProgressIds: "$_id.achievementProgressIds",
      deviceSeries: "$_id.deviceSeries",
      userFigurineTokenIds: "$_id.userFigurineTokenIds",
      size: 1,
      timeRange: {
        start: "$minCreateAt",
        end: "$maxCreateAt",
      },
      status: DeviceLogBackupStatus.OPEN, // 添加 status 字段，值为 'OPEN'
      objectIds: 1, // 收集 ObjectId
    },
  },
];

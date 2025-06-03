import path from "path";

import { listProjectGears } from "@haivivi/aiot-sdk-ts-fetch";
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Cursor, Model } from "mongoose";
import { RedisClientType } from "redis";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { getObject } from "src/lib/s3";
import { sortFilterByIndex } from "src/lib/sort";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { CreateDeviceLogAiotInputCommandDto } from "./dto/create-device-aiot-input-command.dto";
import { CreateDeviceLogAiotInputMessageDto } from "./dto/create-device-aiot-input-message.dto";
import { CreateDeviceLogAiotOutputCommandDto } from "./dto/create-device-aiot-output-command.dto";
import { CreateDeviceLogAiotOutputMessageDto } from "./dto/create-device-aiot-output-message.dto";
import { CreateDeviceLogUftChanedDto } from "./dto/create-device-log-uft-chaned.dto";
import { CreateDeviceLogUserPointUpdatedDto } from "./dto/create-device-log-user-point-updated.dto";
import { CreateDeviceLogVdAchievementUpdatedDto } from "./dto/create-device-log-vd-achievement-updated.dto";
import { CreateDeviceLogVdBindingChangedDto } from "./dto/create-device-log-vd-binding-changed.dto";
import { CreateDeviceLogVdCreatedDto } from "./dto/create-device-log-vd-created.dto";
import { CreateDeviceLogVdDeletedDto } from "./dto/create-device-log-vd-deleted.dto";
import { CreateDeviceLogVdEpithetUpdatedDto } from "./dto/create-device-log-vd-epithet-updated.dto";
import { CreateDeviceLogVdUInvitationDto } from "./dto/create-device-log-vd-invitation.dto";
import { CreateDeviceLogVdJungTheoryUpdatedDto } from "./dto/create-device-log-vd-jung-theory-updated.dto";
import { CreateDeviceLogVdMitUpdatedDto } from "./dto/create-device-log-vd-mit-updated.dto";
import { CreateDeviceLogVdReportCreatedDto } from "./dto/create-device-log-vd-report-created.dto";
import { CreateDeviceLogVdUpdatedDto } from "./dto/create-device-log-vd-updated.dto";
import { CreateDeviceLogDto } from "./dto/create-device-log.dto";
import {
  ListDeviceLogByTimelineQuery,
  Sort,
} from "./dto/list-device-log-by-timeline.dto";
import { ListDeviceLogQuery } from "./dto/list-device-log.dto";
import { UpdateDeviceLogDto } from "./dto/update-device-log.dto";
import { UpdateModerationDto } from "./dto/update-moderation.dto";
import {
  DeviceLogBackup,
  DeviceLogBackupDocument,
  DeviceLogBackupStatus,
} from "./entities/device-log-backup.entity";
import {
  DEVICE_LOG_INDEX,
  DeviceLog,
  DeviceLogDocument,
  DeviceLogType,
} from "./entities/device-log.entity";
import { MaximumHeap, MinimumHeap } from "./utilities/heap";
import { SerialNumber } from "./utilities/sn";

const REDIS_PREFIX = "device_log_in_oss:";

function getRedisKey(key: string) {
  return `${REDIS_PREFIX}${key}`;
}

@Injectable()
export class DeviceLogService {
  constructor(
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLogDocument>,
    private readonly userService: UserService,
    @InjectModel(DeviceLogBackup.name)
    private readonly deviceLogBackupModel: Model<DeviceLogBackupDocument>,
    @Inject("REDIS_LRU_CLIENT")
    private readonly redisLruClient: RedisClientType,
  ) {}

  async getSeriesNoOfGears(gearIds: string[]) {
    if (!gearIds || gearIds.length === 0) {
      return [];
    }
    let series: number[] = [];
    try {
      const gearsResp = await listProjectGears({
        path: {
          projectKeyOrId: settings.aiot.project.key,
        },
        query: {
          id: gearIds,
        },
      });
      const gears = gearsResp.data;
      series = gears.map((gear) => SerialNumber.decodeSn(gear.sn).model);
      series = [...new Set(series)];
    } catch (e) {
      console.error("Failed to get gears series number:", e);
    }

    return series;
  }

  async create(createDto: CreateDeviceLogDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...createDto,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotInputCommandLog(
    createDto: CreateDeviceLogAiotInputCommandDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_INPUT_COMMAND,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotOutputCommandLog(
    createDto: CreateDeviceLogAiotOutputCommandDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_OUTPUT_COMMAND,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotInputMessageLog(
    createDto: CreateDeviceLogAiotInputMessageDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AIOT_INPUT_MESSAGE,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createAiotOutputMessageLog(
    createDto: CreateDeviceLogAiotOutputMessageDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.AITO_OUTPUT_MESSAGE,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdAchievementUpdatedLog(
    createDto: CreateDeviceLogVdAchievementUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_ACHIEVEMENT_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdUserPointAddedLog(
    createDto: CreateDeviceLogUserPointUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.USER_POINT_ADDED,
      userScope: user?.scope,
    });
    return await createdDeviceLog.save();
  }

  async createVdUserPointSubtractedLog(
    createDto: CreateDeviceLogUserPointUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.USER_POINT_SUBTRACTED,
      userScope: user?.scope,
    });
    return await createdDeviceLog.save();
  }

  async createVdBindingChangedLog(
    createDto: CreateDeviceLogVdBindingChangedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_BINDING_CHANGED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdCreatedLog(createDto: CreateDeviceLogVdCreatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_CREATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdDeletedLog(createDto: CreateDeviceLogVdDeletedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_DELETED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdInvitationLog(createDto: CreateDeviceLogVdUInvitationDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_INVITATION,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdMitUpdatedLog(createDto: CreateDeviceLogVdMitUpdatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_MIT_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdJungTheoryUpdatedLog(
    createDto: CreateDeviceLogVdJungTheoryUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_JT_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdEpithetUpdatedLog(
    createDto: CreateDeviceLogVdEpithetUpdatedDto,
  ) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_EPITHET_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdReportCreatedLog(createDto: CreateDeviceLogVdReportCreatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_REPORT_CREATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createVdUpdatedLog(createDto: CreateDeviceLogVdUpdatedDto) {
    const { payload, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.userId);
    } catch (error) {
      console.error(
        "Error retrieving user scope during device log creation:",
        error,
      );
    }
    const deviceSeries = await this.getSeriesNoOfGears(createDto.gearIds);
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
      type: DeviceLogType.VD_UPDATED,
      userScope: user?.scope,
      deviceSeries,
    });
    return await createdDeviceLog.save();
  }

  async createUftChanedLog(createDto: CreateDeviceLogUftChanedDto) {
    const { payload, ...rest } = createDto;
    const createdDeviceLog = new this.deviceLogModel({
      ...rest,
      payload: JSON.stringify(payload),
    });
    return await createdDeviceLog.save();
  }

  async count(query: ListDeviceLogQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceLogModel
      .countDocuments(sortFilterByIndex(filter, DEVICE_LOG_INDEX))
      .exec();
  }

  list(query: ListDeviceLogQuery): Promise<DeviceLogDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceLogModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async listByTimeline(
    query: ListDeviceLogByTimelineQuery,
  ): Promise<DeviceLogDocument[]> {
    const [logsInDatabase, logsInBackup] = await Promise.all([
      this.list(query),
      this.listFromBackups(query),
    ]);

    const logs = [...logsInDatabase, ...logsInBackup]
      .sort((a, b) => {
        if (query._sort === Sort.CREATE_AT_ASC) {
          return (
            new Date(a.createAt).getTime() - new Date(b.createAt).getTime()
          );
        } else {
          return (
            new Date(b.createAt).getTime() - new Date(a.createAt).getTime()
          );
        }
      })
      .slice(0, query._limit);

    return logs;
  }

  // 从 backup 中查询
  private async listFromBackups(
    query: ListDeviceLogByTimelineQuery,
  ): Promise<DeviceLogDocument[]> {
    const {
      createAt_gt,
      createAt_lt,
      _sort: sort,
      _limit: limit,
      ...rest
    } = query;
    const { filter } = buildMongooseQuery(rest);

    const backups: DeviceLogBackupDocument[] = [];

    // 处理倒序排列的情况
    if (sort === Sort.CREATE_AT_DESC) {
      const cursor = this.deviceLogBackupModel
        .find({
          ...filter,
          "timeRange.start": { $lt: createAt_lt },
          "timeRange.end": { $gt: createAt_gt },
          status: DeviceLogBackupStatus.CLOSE,
        })
        .sort({ "timeRange.end": -1 })
        .cursor() as unknown as Cursor<DeviceLogBackupDocument>;

      try {
        const heap = new MaximumHeap<DeviceLogBackupDocument>();
        let totalSize: number = 0;
        let backup: DeviceLogBackupDocument;
        while ((backup = await cursor.next())) {
          // 这些超出时间范围的backup可能存在符合条件的log 所以需要放入backups
          if (backup.timeRange.end.getTime() > createAt_lt.getTime()) {
            backups.push(backup);
          } else {
            // 计算安全数据集的数量 超出limit就终止游标遍历

            while (
              heap.getMax() &&
              -heap.getMax().value >= backup.timeRange.end.getTime()
            ) {
              totalSize += heap.getMax().data.size;
              heap.remove();
            }
            if (totalSize >= limit) {
              break;
            }
            backups.push(backup);
            heap.insert({
              value: -backup.timeRange.start.getTime(),
              data: backup,
            });
          }
        }
      } catch (error) {
        throw new InternalServerErrorException({
          message: ` ${error}`,
        });
      } finally {
        await cursor.close();
      }
    }
    // 处理正序排列的情况
    else {
      const cursor = this.deviceLogBackupModel
        .find({
          ...filter,
          "timeRange.end": { $gt: createAt_gt },
          "timeRange.start": { $lt: createAt_lt },
          status: DeviceLogBackupStatus.CLOSE,
        })
        .sort({ "timeRange.start": 1 })
        .cursor() as unknown as Cursor<DeviceLogBackupDocument>;
      try {
        const heap = new MinimumHeap<DeviceLogBackupDocument>();
        let totalSize: number = 0;
        let backup: DeviceLogBackupDocument;
        while ((backup = await cursor.next())) {
          if (backup.timeRange.start.getTime() < createAt_gt.getTime()) {
            backups.push(backup);
          } else {
            while (
              heap.getMin() &&
              heap.getMin().value <= backup.timeRange.start.getTime()
            ) {
              totalSize += heap.getMin().data.size;
              heap.remove();
            }
            if (totalSize >= limit) {
              break;
            }
            backups.push(backup);
            heap.insert({
              value: backup.timeRange.end.getTime(),
              data: backup,
            });
          }
        }
      } catch (error) {
        throw new InternalServerErrorException({
          message: ` ${error}`,
        });
      } finally {
        await cursor.close();
      }
    }

    // 读取文件数据
    const logs = (
      await Promise.all(
        backups.map(async (backup) => {
          const { key, id } = backup;
          const jsonl = await this.getJsonl(key);
          return jsonl
            .split("\n")
            .filter(Boolean)
            .map((line) => {
              const log = JSON.parse(line);
              return {
                ...log,
                id: `backups/${id}/device-logs/${log.id}`,
              };
            });
        }),
      )
    ).flat() as DeviceLogDocument[];

    const validLogs = logs
      .filter(
        (log) =>
          new Date(log.createAt).getTime() > new Date(createAt_gt).getTime() &&
          new Date(log.createAt).getTime() < new Date(createAt_lt).getTime(),
      )
      .sort((a, b) => {
        if (sort === Sort.CREATE_AT_DESC) {
          return (
            new Date(b.createAt).getTime() - new Date(a.createAt).getTime()
          );
        } else {
          return (
            new Date(a.createAt).getTime() - new Date(b.createAt).getTime()
          );
        }
      })
      .slice(0, limit);

    return validLogs;
  }

  async getJsonl(key: string) {
    let jsonl: string;

    const cache = await this.redisLruClient.get(getRedisKey(key));
    if (cache) {
      jsonl = cache;
    } else {
      const fileUrl = path.join(
        settings.oss.bucket,
        settings.oss.prefix,
        "device_logs/v1",
        `${key}.jsonl`,
      );
      try {
        const buffer = await getObject(fileUrl);
        jsonl = buffer.toString("utf-8");
        await this.redisLruClient.set(getRedisKey(key), jsonl);
      } catch (error) {
        throw new InternalServerErrorException({
          code: errCodes.FILE_NOT_FOUND,
          message: `Failed to get file ${fileUrl} from OSS: ${error}`,
        });
      }
    }
    return jsonl;
  }

  listAll(query: ListDeviceLogQuery): Promise<DeviceLogDocument[]> {
    const { sort, filter } = buildMongooseQuery(query);
    return this.deviceLogModel.find(filter).sort(sort).exec();
  }

  get(id: string): Promise<DeviceLogDocument> {
    return this.deviceLogModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateDeviceLogDto,
  ): Promise<DeviceLogDocument> {
    return this.deviceLogModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceLogModel.findByIdAndDelete(id).exec();
  }

  setModeration(id: string, updateDto: UpdateModerationDto) {
    const { moderation } = updateDto;
    if (!moderation) {
      return this.deviceLogModel
        .findByIdAndUpdate(
          id,
          {
            $unset: {
              moderation: "",
            },
          },
          { new: true },
        )
        .exec();
    }
    return this.deviceLogModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async listRecordsByBackupId(id: string): Promise<DeviceLogDocument[]> {
    const backup = await this.deviceLogBackupModel.findById(id);
    if (!backup) {
      throw new NotFoundException({
        code: errCodes.DEVICE_LOG_BACKUP_NOT_FOUND,
        message: `Device log backup by ${id} not found`,
        details: [
          {
            field: "deviceLogBackupId",
            message: `Device log backup by ${id} not found`,
          },
        ],
      });
    }
    if (backup.status === DeviceLogBackupStatus.OPEN) {
      throw new PreconditionFailedException({
        code: errCodes.BACKUP_STATUS_ERROR,
        message: `Status of device log backup ${id} is OPEN`,
      });
    } else {
      const jsonl = await this.getJsonl(backup.key);

      const lines = jsonl.split("\n").filter(Boolean);
      const logs = lines.map((line) => JSON.parse(line));

      return logs.map((log) => ({
        ...log,
        id: `backups/${id}/device-logs/${log.id}`,
      })) as unknown as DeviceLogDocument[];
    }
  }

  async getRecordByBackupId(
    id: string,
    deviceLogId: string,
  ): Promise<DeviceLogDocument> {
    const backup = await this.deviceLogBackupModel.findById(id);
    if (!backup) {
      throw new NotFoundException({
        code: errCodes.DEVICE_LOG_BACKUP_NOT_FOUND,
        message: `Device log backup by ${id} not found`,
        details: [
          {
            field: "deviceLogBackupId",
            message: `Device log backup by ${id} not found`,
          },
        ],
      });
    }
    if (backup.status === DeviceLogBackupStatus.OPEN) {
      throw new PreconditionFailedException({
        code: errCodes.BACKUP_STATUS_ERROR,
        message: `Status of device log backup ${id} is OPEN`,
      });
    } else {
      const jsonl = await this.getJsonl(backup.key);

      const lines = jsonl.split("\n").filter(Boolean);
      const logs = lines.map((line) => JSON.parse(line));
      const log = logs.find((log) => log.id === deviceLogId);
      if (!log) {
        throw new NotFoundException({
          code: errCodes.DEVICE_LOG_NOT_FOUND,
          message: `Device log ${deviceLogId} not found in backup ${id}`,
          details: [
            {
              field: "deviceLogId",
              message: `Device log ${deviceLogId} not found in backup ${id}`,
            },
          ],
        });
      }
      return {
        ...log,
        id: `backups/${id}/device-logs/${log.id}`,
      } as unknown as DeviceLogDocument;
    }
  }
}

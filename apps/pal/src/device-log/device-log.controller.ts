import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import dayjs from "@repo/ts-utils/dayjs";
import { Response } from "express";

import { errCodes } from "src/common";

import { DeviceLogBackupService } from "./device-log-backup.service";
import { DeviceLogService } from "./device-log.service";
import { CreateDeviceLogBackupDto } from "./dto/create-device-log-backups.dto";
import { CreateDeviceLogDto } from "./dto/create-device-log.dto";
import { GenerateDeviceLogBackupsDto } from "./dto/generate-device-log-backups.dto";
import { ListDeviceLogBackupQuery } from "./dto/list-device-log-backup.dto";
import {
  ListDeviceLogByTimelineQuery,
  Sort,
} from "./dto/list-device-log-by-timeline.dto";
import { ListDeviceLogQuery } from "./dto/list-device-log.dto";
import { UpdateModerationDto } from "./dto/update-moderation.dto";
import { DeviceLogBackup } from "./entities/device-log-backup.entity";
import { DeviceLog } from "./entities/device-log.entity";

@ApiTags("device-logs")
@ApiBearerAuth()
@Controller("device-logs")
export class DeviceLogController {
  constructor(
    private readonly deviceLogService: DeviceLogService,
    private readonly deviceLogBackupService: DeviceLogBackupService,
  ) {}

  /**
   * Create device log
   */
  @ApiOperation({ operationId: "createDeviceLog" })
  @ApiCreatedResponse({
    description: "The device log has been successfully created.",
    type: DeviceLog,
  })
  @Post()
  create(@Body() createDto: CreateDeviceLogDto) {
    return this.deviceLogService.create(createDto);
  }

  /**
   * List device logs
   */
  @ApiOperation({ operationId: "listDeviceLogs" })
  @ApiOkResponse({
    description: "A paged array of device log.",
    type: [DeviceLog],
  })
  @Get()
  async list(@Query() query: ListDeviceLogQuery, @Res() res: Response) {
    const data = await this.deviceLogService.list(query);

    if (query._count) {
      const count = await this.deviceLogService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Delete device log
   */
  @ApiOperation({ operationId: "deleteDeviceLog" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":deviceLogId")
  async delete(@Param("deviceLogId") deviceLogId: string) {
    await this.deviceLogService.delete(deviceLogId);
  }

  /**
   * List device logs by timeline
   */
  @ApiOperation({ operationId: "listDeviceLogsByTimeline" })
  @ApiOkResponse({
    description: "A paged array of device log in dedicate timeline.",
    type: [DeviceLog],
  })
  @Get("@timeline")
  listDeviceLogsByTimeline(@Query() query: ListDeviceLogByTimelineQuery) {
    const { userId, virtualDeviceIds, gearIds, userIds } = query;
    if (!userId && !virtualDeviceIds && !gearIds && !userIds) {
      throw new BadRequestException({
        code: errCodes.MISSING_QUERY_PARAMS,
        message:
          "userId, userIds, virtualDeviceIds, or gearIds must be provided, at least one is required.",
      });
    }
    const {
      _sort = Sort.CREATE_AT_DESC,
      createAt_gt = new Date(0),
      createAt_lt = new Date(),
      ...rest
    } = query;
    return this.deviceLogService.listByTimeline({
      _sort,
      createAt_gt,
      createAt_lt,
      ...rest,
    });
  }

  /**
   * Create device log backup
   */
  @ApiOperation({ operationId: "createDeviceLogBackup" })
  @ApiCreatedResponse({
    description: "The character has been successfully created.",
    type: DeviceLogBackup,
  })
  @Post("backups")
  createBackup(@Body() createDto: CreateDeviceLogBackupDto) {
    return this.deviceLogBackupService.create(createDto);
  }

  /**
   * generate device log backups
   */
  @ApiOperation({ operationId: "generateDeviceLogBackups" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("backups/@generate")
  generate(@Body() generateDto: GenerateDeviceLogBackupsDto) {
    const start = generateDto.start ?? dayjs().utc().startOf("day").toDate();
    const end = generateDto.end ?? dayjs(start).utc().endOf("day").toDate();
    return this.deviceLogBackupService.generate(start, end);
  }

  /**
   * List device log backups
   */
  @ApiOperation({ operationId: "listDeviceLogBackups" })
  @ApiOkResponse({
    description: "A paged array of device log backup.",
    type: [DeviceLogBackup],
  })
  @Get("backups")
  async listBackups(
    @Query() query: ListDeviceLogBackupQuery,
    @Res() res: Response,
  ) {
    const data = await this.deviceLogBackupService.list(query);

    if (query._count) {
      const count = await this.deviceLogBackupService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get device log from backup
   */
  @ApiOperation({ operationId: "getDeviceLogFromBackup" })
  @ApiOkResponse({
    description: "The device log from backup with expected id.",
    type: DeviceLog,
  })
  @Get("backups/:deviceLogBackupId/device-logs/:deviceLogId")
  getFromBackup(
    @Param("deviceLogBackupId") deviceLogBackupId: string,
    @Param("deviceLogId") deviceLogId: string,
  ) {
    return this.deviceLogService.getRecordByBackupId(
      deviceLogBackupId,
      deviceLogId,
    );
  }

  /**
   * List device logs from backup
   */
  @ApiOperation({ operationId: "listDeviceLogsFromBackup" })
  @ApiOkResponse({
    description: "The device logs from backup with expected id.",
    type: [DeviceLog],
  })
  @Get("backups/:deviceLogBackupId/device-logs")
  listFromBackup(@Param("deviceLogBackupId") deviceLogBackupId: string) {
    return this.deviceLogService.listRecordsByBackupId(deviceLogBackupId);
  }

  /**
   * Find device log backup by id
   */
  @ApiOperation({ operationId: "getDeviceLogBackup" })
  @ApiOkResponse({
    description: "The device log backup with expected id.",
    type: DeviceLogBackup,
  })
  @Get("backups/:deviceLogBackupId")
  async getBackup(@Param("deviceLogBackupId") deviceLogBackupId: string) {
    const DeviceLogBackup =
      await this.deviceLogBackupService.get(deviceLogBackupId);
    if (!DeviceLogBackup)
      throw new NotFoundException({
        code: errCodes.DEVICE_LOG_BACKUP_NOT_FOUND,
        message: `device log backup ${deviceLogBackupId} not found.`,
        details: [
          {
            field: "deviceLogBackupId",
            message: `device log ${deviceLogBackupId} not found.`,
          },
        ],
      });
    return DeviceLogBackup;
  }

  /**
   * clear device log backup
   */
  @ApiOperation({ operationId: "clearDeviceLogBackups" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("backups/@clear")
  async clearBackups() {
    await this.deviceLogBackupService.clear();
  }

  /**
   * Delete device log backup
   */
  @ApiOperation({ operationId: "deleteDeviceLogBackup" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("backups/:deviceLogBackupId")
  async deleteBackup(@Param("deviceLogBackupId") deviceLogBackupId: string) {
    await this.deviceLogBackupService.delete(deviceLogBackupId);
  }

  /**
   * save backup to disk
   */
  @ApiOperation({ operationId: "saveToDisk" })
  @ApiCreatedResponse({
    description: "Created",
    type: DeviceLogBackup,
  })
  @HttpCode(HttpStatus.CREATED)
  @Post("backups/:deviceLogBackupId/@saveToDisk")
  async saveToDisk(@Param("deviceLogBackupId") deviceLogBackupId: string) {
    return this.deviceLogBackupService.saveToDisk(deviceLogBackupId);
  }

  /**
   * Find device log by id
   */
  @ApiOperation({ operationId: "getDeviceLog" })
  @ApiOkResponse({
    description: "The device log with expected id.",
    type: DeviceLog,
  })
  @Get(":deviceLogId")
  async get(@Param("deviceLogId") deviceLogId: string) {
    const DeviceLog = await this.deviceLogService.get(deviceLogId);
    if (!DeviceLog)
      throw new NotFoundException({
        code: errCodes.DEVICE_LOG_NOT_FOUND,
        message: `device log ${deviceLogId} not found.`,
        details: [
          {
            field: "deviceLogId",
            message: `device log ${deviceLogId} not found.`,
          },
        ],
      });
    return DeviceLog;
  }

  /**
   * set device log moderation by id
   */
  @ApiOperation({ operationId: "setDeviceLogModeration" })
  @ApiOkResponse({
    description: "The device log with expected id.",
    type: DeviceLog,
  })
  @Post(":deviceLogId/@setModeration")
  async setModeration(
    @Param("deviceLogId") deviceLogId: string,
    @Body() updateDto: UpdateModerationDto,
  ) {
    return this.deviceLogService.setModeration(deviceLogId, updateDto);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Request, Response } from "express";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogUserPointUpdatedDto } from "src/device-log/dto/create-device-log-user-point-updated.dto";
import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";
import { LogRecord, setDeviceLogContext } from "src/lib/log";

import { CreateGearCheckInRecordDto } from "./dto/create-gear-check-in-record.dto";
import { ListGearCheckInRecordQuery } from "./dto/list-gear-check-in-record.dto";
import { GearCheckInRecord } from "./entities/gear-check-in-record.entity";
import { GearCheckInRecordService } from "./gear-check-in-record.service";

@ApiTags("gear-check-in-records")
@ApiBearerAuth()
@Controller("gear-check-in-records")
@UseInterceptors(DeviceLogInterceptor)
export class GearCheckInRecordController {
  constructor(
    private readonly gearCheckInRecordService: GearCheckInRecordService,
  ) {}

  /**
   * Create gearCheckInRecord
   */
  @ApiOperation({ operationId: "createGearCheckInRecord" })
  @ApiCreatedResponse({
    description: "The gearCheckInRecord has been created successfully.",
    type: GearCheckInRecord,
  })
  @Post()
  @LogRecord({
    type: DeviceLogType.USER_POINT_ADDED,
  })
  async create(
    @Body() createDto: CreateGearCheckInRecordDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const { ip } = req;
    const userAgent = req.get("user-agent");
    createDto.checkInIp = createDto.checkInIp || ip;
    createDto.userAgent = createDto.userAgent || userAgent;
    const { created, virtualDevice } =
      await this.gearCheckInRecordService.create(createDto);

    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid, created.userId],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        userId: created.userId,
        type: UserPointUpdateType.GEAR_CHECK_IN,
        gearId: created.gearId,
        virtualDeviceId: created.virtualDeviceId,
        gearCheckInRecordId: created.id,
        amount: settings.checkInPoint,
        description: "设备打卡"
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(created);

    return created;
  }

  /**
   * List gearCheckInRecords
   */
  @ApiOperation({ operationId: "listGearCheckInRecords" })
  @ApiOkResponse({
    description: "A paged array of gearCheckInRecords.",
    type: [GearCheckInRecord],
  })
  @Get()
  async list(@Query() query: ListGearCheckInRecordQuery, @Res() res: Response) {
    const data = await this.gearCheckInRecordService.list(query);

    if (query._count) {
      const count = await this.gearCheckInRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find gearCheckInRecord by id
   */
  @ApiOperation({ operationId: "getGearCheckInRecord" })
  @ApiOkResponse({
    description: "Get the gearCheckInRecord with expected id.",
    type: GearCheckInRecord,
  })
  @Get(":gearCheckInRecordId")
  async get(@Param("gearCheckInRecordId") gearCheckInRecordId: string) {
    const gearCheckInRecord =
      await this.gearCheckInRecordService.get(gearCheckInRecordId);
    if (!gearCheckInRecord)
      throw new NotFoundException({
        code: errCodes.GEAR_CHECK_IN_RECORD_NOT_FOUND,
        message: `gearCheckInRecord ${gearCheckInRecordId} not found.`,
        details: [
          {
            field: "gearCheckInRecordId",
            message: `gearCheckInRecord ${gearCheckInRecordId} not found.`,
          },
        ],
      });
    return gearCheckInRecord;
  }

  /**
   * Delete gearCheckInRecord
   */
  @ApiOperation({ operationId: "deleteGearCheckInRecord" })
  @ApiOkResponse({
    description: "gearCheckInRecord deleted",
    type: GearCheckInRecord,
  })
  @Delete(":gearCheckInRecordId")
  @LogRecord({
    type: DeviceLogType.USER_POINT_SUBTRACTED,
  })
  async delete(
    @Param("gearCheckInRecordId") gearCheckInRecordId: string,
    @Res() res: Response,
  ) {
    const { gearCheckInRecord, virtualDevice } =
      await this.gearCheckInRecordService.delete(gearCheckInRecordId);

    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid, gearCheckInRecord.userId],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        userId: gearCheckInRecord.userId,
        type: UserPointUpdateType.GEAR_CHECK_IN,
        gearId: gearCheckInRecord.gearId,
        virtualDeviceId: gearCheckInRecord.virtualDeviceId,
        gearCheckInRecordId: gearCheckInRecord.id,
        amount: settings.checkInPoint,
        description: "设备打卡",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(gearCheckInRecord);
    return gearCheckInRecord;
  }
}

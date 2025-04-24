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
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { LogRecord, LogRecordAction } from "src/lib/log";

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
    action: LogRecordAction.GEAR_CHECK_IN,
  })
  create(@Body() createDto: CreateGearCheckInRecordDto, @Req() req: Request) {
    const { ip } = req;
    const userAgent = req.get("user-agent");
    createDto.checkInIp = createDto.checkInIp || ip;
    createDto.userAgent = createDto.userAgent || userAgent;
    return this.gearCheckInRecordService.create(createDto);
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
    action: LogRecordAction.GEAR_CHECK_IN,
  })
  async delete(@Param("gearCheckInRecordId") gearCheckInRecordId: string) {
    const gearCheckInRecord =
      await this.gearCheckInRecordService.delete(gearCheckInRecordId);
    return gearCheckInRecord;
  }
}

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

import { CreateUserCheckInRecordDto } from "./dto/create-user-check-in-record.dto";
import { ListUserCheckInRecordQuery } from "./dto/list-user-check-in-record.dto";
import { UserCheckInRecord } from "./entities/user-check-in-record.entity";
import { UserCheckInRecordService } from "./user-check-in-record.service";

@ApiTags("user-check-in-records")
@ApiBearerAuth()
@Controller("user-check-in-records")
@UseInterceptors(DeviceLogInterceptor)
export class UserCheckInRecordController {
  constructor(
    private readonly userCheckInRecordService: UserCheckInRecordService,
  ) {}

  /**
   * Create userCheckInRecord
   */
  @ApiOperation({ operationId: "createUserCheckInRecord" })
  @ApiCreatedResponse({
    description: "The userCheckInRecord has been created successfully.",
    type: UserCheckInRecord,
  })
  @Post()
  @LogRecord({
    type: DeviceLogType.USER_POINT_ADDED,
    action: LogRecordAction.USER_CHECK_IN,
  })
  create(@Body() createDto: CreateUserCheckInRecordDto, @Req() req: Request) {
    const { ip } = req;
    const userAgent = req.get("user-agent");
    createDto.checkInIp = createDto.checkInIp || ip;
    createDto.userAgent = createDto.userAgent || userAgent;
    return this.userCheckInRecordService.create(createDto);
  }

  /**
   * List userCheckInRecords
   */
  @ApiOperation({ operationId: "listUserCheckInRecords" })
  @ApiOkResponse({
    description: "A paged array of userCheckInRecords.",
    type: [UserCheckInRecord],
  })
  @Get()
  async list(@Query() query: ListUserCheckInRecordQuery, @Res() res: Response) {
    const data = await this.userCheckInRecordService.list(query);

    if (query._count) {
      const count = await this.userCheckInRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find userCheckInRecord by id
   */
  @ApiOperation({ operationId: "getUserCheckInRecord" })
  @ApiOkResponse({
    description: "Get the userCheckInRecord with expected id.",
    type: UserCheckInRecord,
  })
  @Get(":userCheckInRecordId")
  async get(@Param("userCheckInRecordId") userCheckInRecordId: string) {
    const userCheckInRecord =
      await this.userCheckInRecordService.get(userCheckInRecordId);
    if (!userCheckInRecord)
      throw new NotFoundException({
        code: errCodes.USER_CHECK_IN_RECORD_NOT_FOUND,
        message: `UserCheckInRecord ${userCheckInRecordId} not found.`,
        details: [
          {
            field: "userCheckInRecordId",
            message: `UserCheckInRecord ${userCheckInRecordId} not found.`,
          },
        ],
      });
    return userCheckInRecord;
  }

  /**
   * Delete userCheckInRecord
   */
  @ApiOperation({ operationId: "deleteUserCheckInRecord" })
  @ApiOkResponse({
    description: "userCheckInRecord deleted",
    type: UserCheckInRecord,
  })
  @Delete(":userCheckInRecordId")
  @LogRecord({
    type: DeviceLogType.USER_POINT_SUBTRACTED,
    action: LogRecordAction.USER_CHECK_IN,
  })
  async delete(@Param("userCheckInRecordId") userCheckInRecordId: string) {
    const userCheckInRecord =
      this.userCheckInRecordService.delete(userCheckInRecordId);
    return userCheckInRecord;
  }
}

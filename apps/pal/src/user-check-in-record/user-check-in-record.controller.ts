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
  })
  async create(
    @Body() createDto: CreateUserCheckInRecordDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const { ip } = req;
    const userAgent = req.get("user-agent");
    createDto.checkInIp = createDto.checkInIp || ip;
    createDto.userAgent = createDto.userAgent || userAgent;
    const record = await this.userCheckInRecordService.create(createDto);

    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [record.userId],
      payload: {
        userId: record.userId,
        type: UserPointUpdateType.USER_CHECK_IN,
        userCheckInRecordId: record.id,
        amount: settings.checkInPoint,
        description: "用户打卡",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(record);
    return record;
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
  })
  async delete(
    @Param("userCheckInRecordId") userCheckInRecordId: string,
    @Res() res: Response,
  ) {
    const userCheckInRecord =
      await this.userCheckInRecordService.delete(userCheckInRecordId);

    const deviceLogContext: Omit<
      CreateDeviceLogUserPointUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [userCheckInRecord.userId],
      payload: {
        userId: userCheckInRecord.userId,
        type: UserPointUpdateType.USER_CHECK_IN,
        userCheckInRecordId: userCheckInRecord.id,
        amount: settings.checkInPoint,
        description: "用户打卡",
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(userCheckInRecord);

    return userCheckInRecord;
  }
}

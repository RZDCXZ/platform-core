import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { errCodes } from 'src/common';

import { DeviceLogService } from './device-log.service';
import { CreateDeviceLogDto } from './dto/create-device-log.dto';
import { ListDeviceLogQuery } from './dto/list-device-log.dto';
import { UpdateModerationDto } from './dto/update-moderation.dto';
import { DeviceLog } from './entities/device-log.entity';

@ApiTags('device-logs')
@ApiBearerAuth()
@Controller('device-logs')
export class DeviceLogController {
  constructor(private readonly deviceLogService: DeviceLogService) {}

  /**
   * Create device log
   */
  @ApiOperation({ operationId: 'createDeviceLog' })
  @ApiCreatedResponse({
    description: 'The device log has been successfully created.',
    type: DeviceLog,
  })
  @Post()
  create(@Body() createDto: CreateDeviceLogDto) {
    return this.deviceLogService.create(createDto);
  }

  /**
   * List device logs
   */
  @ApiOperation({ operationId: 'listDeviceLogs' })
  @ApiOkResponse({
    description: 'A paged array of device log.',
    type: [DeviceLog],
  })
  @Get()
  async list(@Query() query: ListDeviceLogQuery, @Res() res: Response) {
    const count = await this.deviceLogService.count(query);
    const data = await this.deviceLogService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find device log by id
   */
  @ApiOperation({ operationId: 'getDeviceLog' })
  @ApiOkResponse({
    description: 'The device log with expected id.',
    type: DeviceLog,
  })
  @Get(':deviceLogId')
  async get(@Param('deviceLogId') deviceLogId: string) {
    const DeviceLog = await this.deviceLogService.get(deviceLogId);
    if (!DeviceLog)
      throw new NotFoundException({
        code: errCodes.DEVICE_OPERATION_NOT_FOUND,
        message: `device log ${deviceLogId} not found.`,
        details: [
          {
            field: 'deviceLogId',
            message: `device log ${deviceLogId} not found.`,
          },
        ],
      });
    return DeviceLog;
  }

  /**
   * set device log moderation by id
   */
  @ApiOperation({ operationId: 'setDeviceLogModeration' })
  @ApiOkResponse({
    description: 'The device log with expected id.',
    type: DeviceLog,
  })
  @Post(':deviceLogId/@setModeration')
  async setModeration(
    @Param('deviceLogId') deviceLogId: string,
    @Body() updateDto: UpdateModerationDto,
  ) {
    return this.deviceLogService.setModeration(deviceLogId, updateDto);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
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
import { Response } from "express";

import { errCodes } from "src/common";

import { DeviceSeriesService } from "./device-series.service";
import { CountVirtualDevicesDto } from "./dto/count-device-series.dto";
import { CreateDeviceSeriesDto } from "./dto/create-device-series.dto";
import { ListDeviceSeriesQuery } from "./dto/list-device-series.dto";
import { UpdateDeviceSeriesDto } from "./dto/update-device-series.dto";
import { DeviceSeriesCountResult } from "./entities/device-series-count.result.entity";
import { DeviceSeries } from "./entities/device-series.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("device-series")
export class DeviceSeriesController {
  constructor(private readonly deviceSeriesService: DeviceSeriesService) {}

  /**
   * Create device series
   */
  @ApiOperation({ operationId: "createDeviceSeries" })
  @ApiCreatedResponse({
    description: "The device series has been successfully created.",
    type: DeviceSeries,
  })
  @Post()
  create(@Body() createDto: CreateDeviceSeriesDto) {
    return this.deviceSeriesService.create(createDto);
  }

  /**
   * List device series
   */
  @ApiOperation({ operationId: "listDeviceSeries" })
  @ApiOkResponse({
    description: "A paged array of device series.",
    type: [DeviceSeries],
  })
  @Get()
  async list(@Query() query: ListDeviceSeriesQuery, @Res() res: Response) {
    const data = await this.deviceSeriesService.list(query);

    if (query._count) {
      const count = await this.deviceSeriesService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * count device series
   */
  @ApiOperation({ operationId: "countDeviceSeries" })
  @ApiOkResponse({
    description: "The total number of device series",
    type: DeviceSeriesCountResult,
  })
  @Get("@count")
  async countDeviceSeries(@Query() query: CountVirtualDevicesDto) {
    const count = await this.deviceSeriesService.count(query);
    return { count };
  }

  /**
   * Find device series by id
   */
  @ApiOperation({ operationId: "getDeviceSeries" })
  @ApiOkResponse({
    description: "The device series with expected id.",
    type: DeviceSeries,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const deviceSeries = await this.deviceSeriesService.get(searchCriteria);
    if (!deviceSeries)
      throw new NotFoundException({
        code: errCodes.DEVICE_SERIES_NOT_FOUND,
        message: `Device series ${searchCriteria} not found.`,
        details: [
          {
            message: `Device series ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceSeries;
  }

  /**
   * Update device series
   */
  @ApiOperation({ operationId: "updateDeviceSeries" })
  @ApiOkResponse({
    description: "The device series updated.",
    type: DeviceSeries,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateDeviceSeriesDto,
  ) {
    const deviceSeries = await this.deviceSeriesService.update(
      searchCriteria,
      updateDto,
    );
    if (!deviceSeries)
      throw new NotFoundException({
        code: errCodes.DEVICE_SERIES_NOT_FOUND,
        message: `Device series ${searchCriteria} not found.`,
        details: [
          {
            message: `Device series ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceSeries;
  }

  /**
   * Delete device series
   */
  @ApiOperation({ operationId: "deleteDeviceSeries" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    await this.deviceSeriesService.delete(searchCriteria);
  }
}

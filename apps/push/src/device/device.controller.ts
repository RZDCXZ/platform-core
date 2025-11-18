import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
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

import { BaseDeleteDto } from "src/common/base-delete.dto";
import {
  ProjectGuardModule,
  WithProjectGuard,
} from "src/project/project.guard";

import { DeviceService } from "./device.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { ListDeviceQuery } from "./dto/list-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { Device } from "./entities/device.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("devices")
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  /**
   * Create device
   */
  @ApiOperation({ operationId: "createDevice" })
  @ApiCreatedResponse({
    description: "Create device.",
    type: Device,
  })
  @WithProjectGuard({ module: ProjectGuardModule.DEVICE })
  @Post()
  async create(@Body() createDto: CreateDeviceDto) {
    return await this.deviceService.create(createDto);
  }

  /**
   * List devices
   */
  @ApiOperation({ operationId: "listDevices" })
  @ApiOkResponse({
    description: "List devices.",
    type: [Device],
  })
  @Get()
  async list(@Query() query: ListDeviceQuery, @Res() res: Response) {
    const data = await this.deviceService.list(query);

    if (query._count) {
      const count = await this.deviceService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
  }

  /**
   * Find device by id
   */
  @ApiOperation({ operationId: "getDevice" })
  @ApiOkResponse({
    description: "Get device by device.",
    type: Device,
  })
  @Get(":deviceId")
  async get(@Param("deviceId") deviceId: string) {
    return await this.deviceService.get(deviceId);
  }

  /**
   * Update device
   */
  @ApiOperation({ operationId: "updateDevice" })
  @ApiOkResponse({
    description: "Update device.",
    type: Device,
  })
  @WithProjectGuard({ module: ProjectGuardModule.DEVICE })
  @Patch(":deviceId")
  async update(
    @Param("deviceId") deviceId: string,
    @Body() updateDto: UpdateDeviceDto,
  ) {
    return await this.deviceService.update(deviceId, updateDto);
  }

  /**
   * Delete device
   */
  @ApiOperation({ operationId: "deleteDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":deviceId")
  async delete(
    @Param("deviceId") deviceId: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.deviceService.delete(deviceId, dto);
  }

  /**
   * restore device
   */
  @ApiOperation({ operationId: "restoreDevice" })
  @ApiOkResponse({
    description: "Restore device.",
    type: Device,
  })
  @Post(":deviceId/@restore")
  async restore(@Param("deviceId") deviceId: string) {
    return this.deviceService.restore(deviceId);
  }
}

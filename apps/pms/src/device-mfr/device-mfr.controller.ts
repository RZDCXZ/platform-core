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

import { DeviceMfrService } from "./device-mfr.service";
import { CreateDeviceMfrDto } from "./dto/create-device-mfr.dto";
import { ListDeviceMfrQuery } from "./dto/list-device-mfr.dto";
import { UpdateDeviceMfrDto } from "./dto/update-device-mfr.dto";
import { DeviceMfr } from "./entities/device-mfr.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("device-mfrs")
export class DeviceMfrController {
  constructor(private readonly deviceMfrService: DeviceMfrService) {}

  /**
   * Create device manufacture
   */
  @ApiOperation({ operationId: "createDeviceMfr" })
  @ApiCreatedResponse({
    description: "The device manufacture has been successfully created.",
    type: DeviceMfr,
  })
  @Post()
  create(@Body() createDto: CreateDeviceMfrDto) {
    return this.deviceMfrService.create(createDto);
  }

  /**
   * List device manufactures
   */
  @ApiOperation({ operationId: "listDeviceMfrs" })
  @ApiOkResponse({
    description: "A paged array of device manufacture.",
    type: [DeviceMfr],
  })
  @Get()
  async list(@Query() query: ListDeviceMfrQuery, @Res() res: Response) {
    const data = await this.deviceMfrService.list(query);

    if (query._count) {
      const count = await this.deviceMfrService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find device manufacture by id
   */
  @ApiOperation({ operationId: "getDeviceMfr" })
  @ApiOkResponse({
    description: "The device manufacture with expected id.",
    type: DeviceMfr,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const deviceMfr = await this.deviceMfrService.get(searchCriteria);
    if (!deviceMfr)
      throw new NotFoundException({
        code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
        message: `Device manufacture ${searchCriteria} not found.`,
        details: [
          {
            message: `Device manufacture ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceMfr;
  }

  /**
   * Update device manufacture
   */
  @ApiOperation({ operationId: "updateDeviceMfr" })
  @ApiOkResponse({
    description: "The device manufacture has been updated.",
    type: DeviceMfr,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateDeviceMfrDto,
  ) {
    const deviceMfr = await this.deviceMfrService.update(
      searchCriteria,
      updateDto,
    );
    if (!deviceMfr)
      throw new NotFoundException({
        code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
        message: `Device manufacture ${searchCriteria} not found.`,
        details: [
          {
            message: `Device manufacture ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceMfr;
  }

  /**
   * Delete device manufacture
   */
  @ApiOperation({ operationId: "deleteDeviceMfr" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    await this.deviceMfrService.delete(searchCriteria);
  }
}

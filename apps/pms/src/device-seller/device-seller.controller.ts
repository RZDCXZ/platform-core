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

import { DeviceSellerService } from "./device-seller.service";
import { CreateDeviceSellerDto } from "./dto/create-device-seller.dto";
import { ListDeviceSellerQuery } from "./dto/list-device-seller.dto";
import { UpdateDeviceSellerDto } from "./dto/update-device-seller.dto";
import { DeviceSeller } from "./entities/device-seller.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("device-sellers")
export class DeviceSellerController {
  constructor(private readonly deviceSellerService: DeviceSellerService) {}

  /**
   * Create device seller
   */
  @ApiOperation({ operationId: "createDeviceSeller" })
  @ApiCreatedResponse({
    description: "The device seller has been successfully created.",
    type: DeviceSeller,
  })
  @Post()
  create(@Body() createDto: CreateDeviceSellerDto) {
    return this.deviceSellerService.create(createDto);
  }

  /**
   * List device sellers
   */
  @ApiOperation({ operationId: "listDeviceSellers" })
  @ApiOkResponse({
    description: "A paged array of device seller.",
    type: [DeviceSeller],
  })
  @Get()
  async list(@Query() query: ListDeviceSellerQuery, @Res() res: Response) {
    const data = await this.deviceSellerService.list(query);

    if (query._count) {
      const count = await this.deviceSellerService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find device seller by id
   */
  @ApiOperation({ operationId: "getDeviceSeller" })
  @ApiOkResponse({
    description: "The device seller with expected id.",
    type: DeviceSeller,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const deviceSeller = await this.deviceSellerService.get(searchCriteria);
    if (!deviceSeller)
      throw new NotFoundException({
        code: errCodes.DEVICE_SELLER_NOT_FOUND,
        message: `Device seller ${searchCriteria} not found.`,
        details: [
          {
            message: `Device seller ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceSeller;
  }

  /**
   * Update device seller
   */
  @ApiOperation({ operationId: "updateDeviceSeller" })
  @ApiOkResponse({
    description: "The device seller updated.",
    type: DeviceSeller,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateDeviceSellerDto,
  ) {
    const deviceSeller = await this.deviceSellerService.update(
      searchCriteria,
      updateDto,
    );
    if (!deviceSeller)
      throw new NotFoundException({
        code: errCodes.DEVICE_SELLER_NOT_FOUND,
        message: `Device seller ${searchCriteria} not found.`,
        details: [
          {
            message: `Device seller ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return deviceSeller;
  }

  /**
   * Delete device seller
   */
  @ApiOperation({ operationId: "deleteDeviceSeller" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    await this.deviceSellerService.delete(searchCriteria);
  }
}

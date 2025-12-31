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

import { CreateFirmwareDto } from "./dto/create-firmware.dto";
import { ListFirmwareQuery } from "./dto/list-firmware.dto";
import { UpdateFirmwareDto } from "./dto/update-firmware.dto";
import { Firmware } from "./entities/firmware.entity";
import { FirmwareService } from "./firmware.service";

@ApiTags("firmwares")
@ApiBearerAuth()
@Controller("firmwares")
export class FirmwareController {
  constructor(private readonly firmwareService: FirmwareService) {}

  /**
   * Create firmware
   */
  @ApiOperation({ operationId: "createFirmware" })
  @ApiCreatedResponse({
    description: "The firmware has been successfully created.",
    type: Firmware,
  })
  @Post()
  create(@Body() createDto: CreateFirmwareDto) {
    return this.firmwareService.create(createDto);
  }

  /**
   * List firmwares
   */
  @ApiOperation({ operationId: "listFirmwares" })
  @ApiOkResponse({
    description: "A paged array of firmwares.",
    type: [Firmware],
  })
  @Get()
  async list(@Query() query: ListFirmwareQuery, @Res() res: Response) {
    const data = await this.firmwareService.list(query);
    if (query._limit) {
      const count = await this.firmwareService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
    return data;
  }

  /**
   * Find firmware by id
   */
  @ApiOperation({ operationId: "getFirmware" })
  @ApiOkResponse({
    description: "The firmware with expected id.",
    type: Firmware,
  })
  @Get(":firmwareId")
  async get(@Param("firmwareId") firmwareId: string) {
    const firmware = await this.firmwareService.get(firmwareId);
    if (!firmware) {
      throw new NotFoundException({
        code: errCodes.FIRMWARE_NOT_FOUND,
        message: `Firmware ${firmwareId} not found.`,
        details: [
          {
            field: "firmwareId",
            message: `Firmware ${firmwareId} not found.`,
          },
        ],
      });
    }
    return firmware;
  }

  /**
   * Update firmware
   */
  @ApiOperation({ operationId: "updateFirmware" })
  @ApiOkResponse({
    description: "The firmware updated.",
    type: Firmware,
  })
  @Patch(":firmwareId")
  async update(
    @Param("firmwareId") firmwareId: string,
    @Body() updateDto: UpdateFirmwareDto,
  ) {
    const firmware = await this.firmwareService.update(firmwareId, updateDto);
    if (!firmware) {
      throw new NotFoundException({
        code: errCodes.FIRMWARE_NOT_FOUND,
        message: `Firmware ${firmwareId} not found.`,
        details: [
          {
            field: "firmwareId",
            message: `Firmware ${firmwareId} not found.`,
          },
        ],
      });
    }
    return firmware;
  }

  /**
   * Delete firmware
   */
  @ApiOperation({ operationId: "deleteFirmware" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":firmwareId")
  async delete(@Param("firmwareId") firmwareId: string) {
    await this.firmwareService.delete(firmwareId);
  }
}

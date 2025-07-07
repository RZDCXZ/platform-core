import { InjectQueue } from "@nestjs/bull";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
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
import { Queue } from "bull";
import { Response } from "express";

import { errCodes } from "src/common";
import {
  ACTION_DEVICE_GEN_RECORD,
  JOB_DEVICE_GEN_RECORD,
} from "src/config/constants";

import { DeviceGenRecordService } from "./device-gen-record.service";
import { CreateDeviceGenRecordDto } from "./dto/create-device-gen-record.dto";
import { ListDeviceGenRecordQuery } from "./dto/list-device-gen-record.dto";
import { UpdateDeviceGenRecordDto } from "./dto/update-device-gen-record.dto";
import {
  ProvisionDeviceDto,
  ProvisionDeviceResult,
} from "./dto/update-device-provision.dto";
import { DeviceGenRecord } from "./entities/device-gen-record.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("device-gen-records")
export class DeviceGenRecordController {
  constructor(
    private readonly deviceGenRecordService: DeviceGenRecordService,
    @InjectQueue(JOB_DEVICE_GEN_RECORD)
    private readonly deviceGenRecordQueue: Queue,
  ) {}

  /**
   * Create device generation record
   */
  @ApiOperation({ operationId: "createDeviceGenRecord" })
  @ApiCreatedResponse({
    description: "The device generation record has been successfully created.",
    type: DeviceGenRecord,
  })
  @Post()
  async create(@Body() createDto: CreateDeviceGenRecordDto) {
    const deviceGenRecord = await this.deviceGenRecordService.create(createDto);

    await this.deviceGenRecordQueue.add(
      ACTION_DEVICE_GEN_RECORD,
      deviceGenRecord.id,
    );

    return deviceGenRecord;
  }

  /**
   * List device generation records
   */
  @ApiOperation({ operationId: "listDeviceGenRecords" })
  @ApiOkResponse({
    description: "A paged array of device generation records.",
    type: [DeviceGenRecord],
  })
  @Get()
  async list(@Query() query: ListDeviceGenRecordQuery, @Res() res: Response) {
    const data = await this.deviceGenRecordService.list(query);

    if (query._count) {
      const count = await this.deviceGenRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find device generation record by id
   */
  @ApiOperation({ operationId: "getDeviceGenRecord" })
  @ApiOkResponse({
    description: "The device generation record with the expected id.",
    type: DeviceGenRecord,
  })
  @Get(":deviceGenRecordId")
  async get(@Param("deviceGenRecordId") deviceGenRecordId: string) {
    const deviceGenRecord =
      await this.deviceGenRecordService.get(deviceGenRecordId);
    if (!deviceGenRecord)
      throw new NotFoundException({
        code: errCodes.DEVICE_GEN_RECORD_NOT_FOUND,
        message: `Device generation record ${deviceGenRecordId} not found.`,
        details: [
          {
            message: `Device generation record ${deviceGenRecordId} not found.`,
            field: "deviceGenRecordId",
          },
        ],
      });
    return deviceGenRecord;
  }

  /**
   * Update device generation record
   */
  @ApiOperation({ operationId: "updateDeviceGenRecord" })
  @ApiOkResponse({
    description: "The device generation record updated.",
    type: DeviceGenRecord,
  })
  @Patch(":deviceGenRecordId")
  async update(
    @Param("deviceGenRecordId") deviceGenRecordId: string,
    @Body() updateDto: UpdateDeviceGenRecordDto,
  ) {
    const deviceGenRecord = await this.deviceGenRecordService.update(
      deviceGenRecordId,
      updateDto,
    );
    if (!deviceGenRecord)
      throw new NotFoundException({
        code: errCodes.DEVICE_GEN_RECORD_NOT_FOUND,
        message: `Device generation record ${deviceGenRecordId} not found.`,
        details: [
          {
            message: `Device generation record ${deviceGenRecordId} not found.`,
            field: "deviceGenRecordId",
          },
        ],
      });
    return deviceGenRecord;
  }

  /**
   * Delete device generation record
   */
  @ApiOperation({ operationId: "deleteDeviceGenRecord" })
  @ApiNoContentResponse({
    description: "The device generation record has been successfully deleted.",
  })
  @Delete(":deviceGenRecordId")
  @HttpCode(204)
  async delete(@Param("deviceGenRecordId") deviceGenRecordId: string) {
    await this.deviceGenRecordService.delete(deviceGenRecordId);
  }

  /**
   * Update device provision
   */
  @ApiOperation({
    operationId: "updateDeviceProvision",
    summary: "Provision device with IMEI numbers",
    description:
      "Updates device with IMEI numbers and retrieves corresponding MIIT licenses. Only devices with UNSPECIFIED status can be provisioned.",
  })
  @ApiOkResponse({
    description: "The device has been successfully provisioned.",
    type: ProvisionDeviceResult,
    schema: {
      example: {
        sn: "TEST987654321",
        eid: "TEST002DEVICE002",
        miitLicenses: ["02-A999-888777", "02-A999-888778 "],
      },
    },
  })
  @Post(":deviceGenRecordId/@provision")
  async updateDeviceProvision(
    @Param("deviceGenRecordId") deviceGenRecordId: string,
    @Body() provisionDto: ProvisionDeviceDto,
  ) {
    const result = await this.deviceGenRecordService.updateDeviceProvision(
      deviceGenRecordId,
      provisionDto.imei,
    );
    if (!result) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `No device with genRecordId ${deviceGenRecordId} matches the criteria.`,
        details: [
          {
            message: `No device with genRecordId ${deviceGenRecordId} matches the criteria.`,
            field: "deviceGenRecordId",
          },
        ],
      });
    }
    return result;
  }
}

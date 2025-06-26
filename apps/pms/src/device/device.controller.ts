import { InjectQueue } from "@nestjs/bull";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Request,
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
import dayjs from "@repo/ts-utils/dayjs";
import { Queue } from "bull";
import { Request as ExpressRequest, Response } from "express";

import { RequestWithPassport } from "src/auth";
import { errCodes } from "src/common";
import {
  ACTION_DEVICE_BATCH_INBOUND,
  ACTION_DEVICE_BATCH_OUTBOUND,
  ACTION_ERP_SYNC,
  JOB_DEVICE_BATCH_BOUND,
  JOB_ERP_SYNC,
} from "src/config/constants";
import { DeviceSeriesService } from "src/device-series";
import { ResellerService } from "src/reseller";
import {
  StockTxnExceptionCode,
  StockTxnMethod,
  StockTxnService,
  StockTxnStatus,
  StockTxnType,
} from "src/stock-txn";

import { DeviceService } from "./device.service";
import { AggregateDeviceDto } from "./dto/aggregate-device.dto";
import { BatchBoundDeviceDto } from "./dto/batch-bound-device.dto";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { GetDeviceByEid } from "./dto/get-device-by-eid.dto";
import { GetDeviceBySn } from "./dto/get-device-by-sn.dto";
import { InboundDeviceDto } from "./dto/inbound-device.dto";
import { ListDeviceQuery } from "./dto/list-device.dto";
import { OutboundDeviceDto } from "./dto/outbound-device.dto";
import { SyncErpDto } from "./dto/sync-erp.dto";
import { UpdateActivationStatusDto } from "./dto/update-activation-status.dto";
import { DeviceProvistionResult } from "./dto/update-device-provision.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { UpdateLastSeenDto } from "./dto/update-last-seen.dto";
import { UpdateSalesOrderNoDto } from "./dto/update-sales-order-no.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { DeviceAggregateResult } from "./entities/device.aggregate.entity";
import { Device } from "./entities/device.entity";

@ApiTags("device")
@ApiBearerAuth()
@Controller("devices")
export class DeviceController {
  constructor(
    private readonly deviceService: DeviceService,
    private readonly stockTxnService: StockTxnService,
    private readonly resellerService: ResellerService,
    private readonly deviceSeriesService: DeviceSeriesService,
    @InjectQueue(JOB_DEVICE_BATCH_BOUND)
    private readonly deviceBatchBoundQueue: Queue,
    @InjectQueue(JOB_ERP_SYNC)
    private readonly erpSyncQueue: Queue,
  ) {}

  /**
   * Create device
   */
  @ApiOperation({ operationId: "createDevice" })
  @ApiCreatedResponse({
    description: "The device has been successfully created.",
    type: Device,
  })
  @Post()
  async create(@Body() createDto: CreateDeviceDto) {
    return this.deviceService.create(createDto);
  }

  /**
   * List devices
   */
  @ApiOperation({ operationId: "listDevices" })
  @ApiOkResponse({
    description: "A paged array of devices.",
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

    return data;
  }

  /**
   * Find device by id
   */
  @ApiOperation({ operationId: "getDevice" })
  @ApiOkResponse({
    description: "The device with expected deviceIdOrSN.",
    type: Device,
  })
  @Get(":deviceIdOrSN")
  async get(@Param("deviceIdOrSN") deviceIdOrSN: string) {
    const device = await this.deviceService.get(deviceIdOrSN);
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Update device
   */
  @ApiOperation({ operationId: "updateDevice" })
  @ApiOkResponse({
    description: "The device updated.",
    type: Device,
  })
  @Patch(":deviceIdOrSN")
  async update(
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() updateDto: UpdateDeviceDto,
  ) {
    const device = await this.deviceService.update(deviceIdOrSN, updateDto);
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Delete device
   */
  @ApiOperation({ operationId: "deleteDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":deviceIdOrSN")
  async delete(@Param("deviceIdOrSN") deviceIdOrSN: string) {
    await this.deviceService.delete(deviceIdOrSN);
  }

  /**
   * Find device by eid
   */
  @ApiOperation({ operationId: "getDeviceByEid" })
  @ApiOkResponse({
    description: "The device with expected eid.",
    type: Device,
  })
  @Post("@getByEid")
  async getDeviceByEid(@Req() req: Request, @Body() body: GetDeviceByEid) {
    const device = await this.deviceService.getByEid(body.eid);
    if (!device) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by eid ${body.eid} not found.`,
        details: [
          {
            message: `Device by eid ${body.eid} not found.`,
            field: "eid",
          },
        ],
      });
    }

    return device;
  }

  /**
   * Find device by sn
   */
  @ApiOperation({ operationId: "getDeviceBySn" })
  @ApiOkResponse({
    description: "The device with expected sn.",
    type: Device,
  })
  @Post("@getBySn")
  async getDeviceBySn(@Req() req: Request, @Body() body: GetDeviceBySn) {
    const device = await this.deviceService.get(body.sn);
    if (!device) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by sn ${body.sn} not found.`,
        details: [
          {
            message: `Device by sn ${body.sn} not found.`,
            field: "sn",
          },
        ],
      });
    }

    return device;
  }

  /**
   * Aggregate devices
   */
  @ApiOperation({ operationId: "aggregateDevices" })
  @ApiOkResponse({
    description: "A paged array of device aggregate results.",
    type: [DeviceAggregateResult],
  })
  @Post("@aggregate")
  async aggregate(
    @Query() query: ListDeviceQuery,
    @Body() body: AggregateDeviceDto,
  ) {
    return this.deviceService.aggregate(query, body);
  }

  /**
   * Outbound Device
   */
  @ApiOperation({ operationId: "outboundDevice" })
  @ApiOkResponse({
    description: "The device has been successfully outbounded.",
    type: [Device],
  })
  @HttpCode(HttpStatus.OK)
  @Post(":deviceIdOrSN/@outbound")
  async outbound(
    @Request() req: RequestWithPassport,
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() outboundDto: OutboundDeviceDto,
    @Req() request: ExpressRequest,
  ) {
    const device = await this.deviceService.get(deviceIdOrSN);
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });

    const stockTxn = await this.stockTxnService.create({
      method: StockTxnMethod.DIRECT,
      type: StockTxnType.OUTBOUND,
      operateIp: request.ip,
      uid: req.user.subject,
      total: 1,
      success: 0,
      status: StockTxnStatus.CREATED,
      apiRequest: {
        deviceSn: device.sn,
        deviceId: device.id,
        reseller: outboundDto.resellerId,
        outboundType: outboundDto.outboundType,
      },
      notes: outboundDto.notes,
    });

    try {
      await this.deviceService.outbound({
        key: "id",
        keyValue: device.id,
        outboundType: outboundDto.outboundType,
        resellerId: outboundDto.resellerId,
        stockTxnId: stockTxn.id,
        notes: outboundDto.notes,
      });
      await this.stockTxnService.update(stockTxn.id, {
        success: 1,
        status: StockTxnStatus.COMPLETED,
        completeAt: dayjs().toDate(),
      });
      if (outboundDto.resellerId) {
        await this.resellerService.updateStock(outboundDto.resellerId, {
          lastOutboundAt: dayjs().toDate(),
          lastOutboundQty: 1,
          lastOutboundTxnId: stockTxn.id,
        });
      }
      const deviceOutbound = this.deviceService.get(device.id);
      return deviceOutbound;
    } catch (error) {
      await this.stockTxnService.update(stockTxn.id, {
        success: 0,
        status: StockTxnStatus.COMPLETED,
        completeAt: dayjs().toDate(),
        exceptions: [
          {
            code: StockTxnExceptionCode.UNKNOWN_ERROR,
            message: JSON.stringify(error),
          },
        ],
      });
      // @ts-expect-error 历史遗留问题，暂时忽略
      throw new InternalServerErrorException(error.message);
    }
  }

  /**
   * Inbound Device
   */
  @ApiOperation({ operationId: "inboundDevice" })
  @ApiOkResponse({
    description: "The device has been successfully inbounded.",
    type: [Device],
  })
  @HttpCode(HttpStatus.OK)
  @Post(":deviceIdOrSN/@inbound")
  async inbound(
    @Request() req: RequestWithPassport,
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() inboundDto: InboundDeviceDto,
    @Req() request: ExpressRequest,
  ) {
    const device = await this.deviceService.get(deviceIdOrSN);
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });

    const stockTxn = await this.stockTxnService.create({
      method: StockTxnMethod.DIRECT,
      type: StockTxnType.INBOUND,
      operateIp: request.ip,
      uid: req.user.subject,
      total: 1,
      success: 0,
      status: StockTxnStatus.CREATED,
      apiRequest: {
        deviceSn: device.sn,
        deviceId: device.id,
      },
      notes: inboundDto.notes,
    });

    try {
      await this.deviceService.inbound({
        key: "id",
        keyValue: device.id,
        stockTxnId: stockTxn.id,
        notes: inboundDto.notes,
      });
      await this.stockTxnService.update(stockTxn.id, {
        success: 1,
        status: StockTxnStatus.COMPLETED,
        completeAt: dayjs().toDate(),
      });
      const deviceInbound = await this.deviceService.get(device.id);
      return deviceInbound;
    } catch (error) {
      await this.stockTxnService.update(stockTxn.id, {
        success: 0,
        status: StockTxnStatus.COMPLETED,
        completeAt: dayjs().toDate(),
        exceptions: [
          {
            code: StockTxnExceptionCode.UNKNOWN_ERROR,
            message: JSON.stringify(error),
          },
        ],
      });
      // @ts-expect-error 历史遗留问题，暂时忽略
      throw new InternalServerErrorException(error.message);
    }
  }

  /**
   * Batch inbound Device
   */
  @ApiOperation({ operationId: "inboundDeviceBatch" })
  @ApiNoContentResponse({
    description: "The inbound job has been successfully add to queue.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("@inboundDeviceBatch")
  async inboundDeviceBatch(
    @Request() req: RequestWithPassport,
    @Body() batchBoundDto: BatchBoundDeviceDto,
    @Req() request: ExpressRequest,
  ) {
    const { fileUrl, notes } = batchBoundDto;
    const stockTxn = await this.stockTxnService.create({
      method: StockTxnMethod.BATCH,
      type: StockTxnType.INBOUND,
      operateIp: request.ip,
      uid: req.user.subject,
      success: 0,
      status: StockTxnStatus.CREATED,
      fileRequest: {
        url: fileUrl,
        mimeType: "excel",
      },
      notes,
    });
    await this.deviceBatchBoundQueue.add(
      ACTION_DEVICE_BATCH_INBOUND,
      stockTxn.id,
    );
  }

  /**
   * Batch outbound Device
   */
  @ApiOperation({ operationId: "outboundDeviceBatch" })
  @ApiNoContentResponse({
    description: "The outbound job has been successfully add to queue.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("@outboundDeviceBatch")
  async outboundDeviceBatch(
    @Request() req: RequestWithPassport,
    @Body() batchBoundDto: BatchBoundDeviceDto,
    @Req() request: ExpressRequest,
  ) {
    const { fileUrl, notes } = batchBoundDto;
    const stockTxn = await this.stockTxnService.create({
      method: StockTxnMethod.BATCH,
      type: StockTxnType.OUTBOUND,
      operateIp: request.ip,
      uid: req.user.subject,
      status: StockTxnStatus.CREATED,
      fileRequest: {
        url: fileUrl,
        mimeType: "excel",
      },
      notes,
    });
    await this.deviceBatchBoundQueue.add(
      ACTION_DEVICE_BATCH_OUTBOUND,
      stockTxn.id,
    );
  }

  /**
   * Update activation status
   */
  @ApiOperation({ operationId: "updateDeviceActivationStatus" })
  @ApiOkResponse({
    description: "The device activate status is updated",
    type: Device,
  })
  @Post(":deviceIdOrSN/@updateActivationStatus")
  async updateActivationStatus(
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() updateDto: UpdateActivationStatusDto,
  ) {
    const device = await this.deviceService.updateActivationStatus(
      deviceIdOrSN,
      updateDto,
    );
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Update last seen
   */
  @ApiOperation({ operationId: "updateDeviceLastSeen" })
  @ApiOkResponse({
    description: "The device last seen is updated",
    type: Device,
  })
  @Post(":deviceIdOrSN/@updateLastSeen")
  async updateLastSeen(
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() updateDto: UpdateLastSeenDto,
  ) {
    const device = await this.deviceService.updateLastSeen(
      deviceIdOrSN,
      updateDto,
    );
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Update status
   */
  @ApiOperation({ operationId: "updateDeviceStatus" })
  @ApiOkResponse({
    description: "The device status is updated",
    type: Device,
  })
  @Post(":deviceIdOrSN/@updateStatus")
  async updateStatus(
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() updateDto: UpdateStatusDto,
  ) {
    const device = await this.deviceService.updateStatus(
      deviceIdOrSN,
      updateDto,
    );
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Update abnormal states
   */
  @ApiOperation({ operationId: "calcDeviceAbnormalStates" })
  @ApiOkResponse({
    description: "The device abnormal states has been updated.",
    type: Device,
  })
  @Post(":deviceIdOrSN/@calcAbnormalStates")
  async calcAbnormalStates(@Param("deviceIdOrSN") deviceIdOrSN: string) {
    const device = await this.deviceService.calcAbnormalStates(deviceIdOrSN);
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Update salesOrderNo
   */
  @ApiOperation({ operationId: "updateDeviceSalesOrderNo" })
  @ApiOkResponse({
    description: "The device salesOrderNo is updated",
    type: Device,
  })
  @Post(":deviceIdOrSN/@updateSalesOrderNo")
  async updateSalesOrderNo(
    @Param("deviceIdOrSN") deviceIdOrSN: string,
    @Body() updateDto: UpdateSalesOrderNoDto,
  ) {
    const device = await this.deviceService.updateSalesOrderNo(
      deviceIdOrSN,
      updateDto,
    );
    if (!device)
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceIdOrSN} not found.`,
        details: [
          {
            message: `Device ${deviceIdOrSN} not found.`,
            field: "deviceId",
          },
        ],
      });
    return device;
  }

  /**
   * Sync ERP record
   */
  @ApiOperation({ operationId: "syncErpRecord" })
  @ApiNoContentResponse({
    description: "The erpSync job has been successfully add to queue.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("@syncErpRecord")
  async syncErpRecord(@Body() syncErpDto: SyncErpDto) {
    const { erpSyncRecordId } = syncErpDto;
    await this.erpSyncQueue.add(ACTION_ERP_SYNC, erpSyncRecordId);
  }

  /**
   * Update device provision
   */
  @ApiOperation({ operationId: "updateDeviceProvistion" })
  @ApiOkResponse({
    description: "The device has been successfully provisioned.",
    type: DeviceProvistionResult,
  })
  @Post("device-gen-records/:deviceGenRecordId/@provistion")
  async updateDeviceProvistion(
    @Param("deviceGenRecordId") deviceGenRecordId: string,
  ) {
    const result =
      await this.deviceService.updateDeviceProvistion(deviceGenRecordId);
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

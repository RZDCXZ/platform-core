import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { CreateStockHourlySnapshotDto } from './dto/create-stock-hourly-snapshot.dto';
import { WorkPalPaymentsQuery } from './dto/list-pal-payments.dto';
import { ListStockHourlySnapshotQuery } from './dto/list-stock-hourly-snapshot.dto';
import { ListStockItemQuery } from './dto/list-stock-item.dto';
import { StockStatsQuery } from './dto/stock-stats.dto';
import { StockHourlySnapshot } from './entities/stock-hourly-snapshot.entity';
import { StockItem } from './entities/stock-item.entity';
import { StockStatsResult } from './entities/stock-stats.entity';
import { WorkAIotInfo } from './entities/work-aiot-info';
import { WorkPalDeviceLog } from './entities/work-pal-device-log';
import { WorkPalInfo } from './entities/work-pal-info';
import { WorkPalPayment } from './entities/work-pal-payment';
import { WorkPmsInfo } from './entities/work-pms-info';
import { WorkSnInfoResult } from './entities/work-sn-info-result';
import { WorkService } from './work.service';

@ApiTags('work')
@ApiBearerAuth()
@Controller('work')
export class WorkController {
  constructor(private readonly workService: WorkService) {}

  /**
   * create stock snapshot
   */
  @ApiOperation({ operationId: 'createStockSnapshot' })
  @ApiCreatedResponse({
    description: 'The device has been successfully created.',
    type: StockHourlySnapshot,
  })
  @Post('stock')
  async createStockSnapshot(@Body() createDto: CreateStockHourlySnapshotDto) {
    return this.workService.createStockHourlySnapshot(createDto);
  }

  /**
   * Retrieve stock stats based on query parameters.
   * @param query The query parameters for retrieving stock stats.
   * @returns Stock stats result.
   */
  @ApiOperation({ operationId: 'getStockStats' })
  @ApiOkResponse({
    description: 'Stock statistics result.',
    type: StockStatsResult,
  })
  @Get('stock/stats')
  async getStockStats(
    @Query() query: StockStatsQuery,
  ): Promise<StockStatsResult> {
    return this.workService.getStockStats(query);
  }

  /**
   * Retrieves a paginated list of hourly stock snapshots.
   *
   * @param query The query parameters including date range, pagination, and sorting options.
   * @returns A promise that resolves to a list of stock hourly snapshots.
   */
  @ApiOperation({ operationId: 'listStockHourlySnapshot' })
  @ApiOkResponse({
    description: 'A paginated list of stock hourly snapshots.',
    type: [StockHourlySnapshot],
  })
  @Get('stock/hourly-snapshots')
  async ListStockHourlySnapshot(
    @Query() query: ListStockHourlySnapshotQuery,
  ): Promise<StockHourlySnapshot[]> {
    return this.workService.listStockHourlySnapshot(query);
  }

  /*
   * Retrieves A paginated list of stock item.
   *
   * @param query The query parameters.
   * @returns A promise that resolves to a list of stock item.
   */
  @ApiOperation({ operationId: 'listStockItem' })
  @ApiOkResponse({
    description: 'A paginated list of stock item.',
    type: [StockItem],
  })
  @Get('stock/items')
  async ListStockItems(
    @Query() query: ListStockItemQuery,
    @Res() res: Response,
  ): Promise<StockItem[]> {
    const [count, data] = await Promise.all([
      this.workService.countStockItem(query),
      this.workService.listStockItem(query),
    ]);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Retrieve work sn info based on given sn.
   *
   * @param sn The device serial number.
   * @returns Work sn info result.
   */
  @ApiOperation({ operationId: 'getWorkSnInfo' })
  @ApiOkResponse({
    description: 'work sn info',
    type: WorkSnInfoResult,
  })
  @Get('sn/:sn')
  async getWorkSnInfo(@Param('sn') sn: string): Promise<WorkSnInfoResult> {
    return this.workService.getWorkSnInfo(sn);
  }

  /**
   * Retrieve work info by sn from aiot.
   *
   * @param sn The device serial number.
   * @returns A promise that resolves to the work info.
   */
  @ApiOperation({ operationId: 'getWorkSnInfoAIot' })
  @ApiOkResponse({
    description: 'work aiot info',
    type: WorkAIotInfo,
  })
  @Get('sn/:sn/aiot-info')
  async getWorkSnInfoAIot(@Param('sn') sn: string): Promise<WorkAIotInfo> {
    return this.workService.getWorkSnInfoAIot(sn);
  }

  /**
   * Retrieve work info by sn from pms.
   *
   * @param sn The device serial number.
   * @returns A promise that resolves to the work info.
   */
  @ApiOperation({ operationId: 'getWorkSnInfoPms' })
  @ApiOkResponse({
    description: 'work sn info pms',
    type: WorkPmsInfo,
  })
  @Get('sn/:sn/pms-info')
  async getWorkSnInfoPms(@Param('sn') sn: string): Promise<WorkPmsInfo> {
    return this.workService.getWorkSnInfoPms(sn);
  }
  /**
   * pal system info
   *
   * @param sn The device serial number.
   * @returns A promise that resolves to WorkPalInfo: {virtualDevice, user }
   */
  @ApiOperation({ operationId: 'getWorkSnInfoPal' })
  @ApiOkResponse({
    description: 'work pal system info',
    type: WorkPalInfo,
  })
  @Get('sn/:sn/pal-info')
  async getWorkSnInfoPal(@Param('sn') sn: string): Promise<WorkPalInfo> {
    return this.workService.getWorkSnInfoPal(sn);
  }

  /**
   * pal payments info
   *
   * @param sn The device serial number.
   * @returns A promise that resolves to WrokPalPayment
   */
  @ApiOperation({ operationId: 'listWorkSnInfoPalPayments' })
  @ApiOkResponse({
    description: 'work pal payments info',
    type: [WorkPalPayment],
  })
  @Get('sn/:sn/pal-info/payments')
  async listWorkSnInfoPalPayments(
    @Param('sn') sn: string,
    @Res() res: Response,
    @Query() query?: WorkPalPaymentsQuery,
  ): Promise<WorkPalPayment[]> {
    const { list, count } = await this.workService.listWorkSnInfoPalPayments(
      sn,
      query,
    );
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * pal device log
   *
   * @param sn The device serial number.
   * @returns A promise that resolves to WorkPalDeviceLog
   */
  @ApiOperation({ operationId: 'listWrokSnInfoPalDeviceLogs' })
  @ApiOkResponse({
    description: 'work pal devices log info',
    type: [WorkPalDeviceLog],
  })
  @Get('sn/:sn/pal-info/device-logs')
  async listWrokSnInfoPalDeviceLogs(
    @Param('sn') sn: string,
    @Res() res: Response,
    @Query() query?: WorkPalPaymentsQuery,
  ): Promise<WorkPalDeviceLog[]> {
    const { list, count } = await this.workService.listWrokSnInfoPalDeviceLogs(
      sn,
      query,
    );
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }
}

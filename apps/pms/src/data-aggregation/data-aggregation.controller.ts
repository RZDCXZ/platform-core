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
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";

import { DataAggregationScheduleService } from "./data-aggregation.schedule.service";
import { DataAggregationService } from "./data-aggregation.service";
import { CreateStockSnapshotDto } from "./dto/create-stock-snapshot.dto";
import { ListStockSnapshotQuery } from "./dto/list-stock-snapshot.query.dto";
import { StockSnapshotDailyTimelineQuery } from "./dto/stock-snapshot-daily-timeline.query.dto";
import { UpdateStockSnapshotDto } from "./dto/update-stock-snapshot.dto";
import { StockTrend } from "./entities/stock-snapshot-daily-timeline.result.entity";
import {
  StockSnapshot,
  StockSnapshotDocument,
} from "./entities/stock-snapshot.entity";

@ApiTags("data-aggregation")
@ApiBearerAuth()
@Controller("data-aggregation")
export class DataAggregationController {
  constructor(
    private readonly dataAggregationService: DataAggregationService,
    private readonly dataAggregationScheduleService: DataAggregationScheduleService,
  ) {}

  /**
   * Retrieve stock stats based on query parameters.
   * @param query The query parameters for retrieving stock stats.
   * @returns Stock stats result.
   */
  @ApiOperation({ operationId: "getStockSnapshotDailyTimeline" })
  @ApiOkResponse({
    description: "Stock statistics result.",
    type: [StockTrend],
  })
  @Get("stock-snapshots/@dailyTimeline")
  async getStockSnapshotDailyTimeline(
    @Query() query: StockSnapshotDailyTimelineQuery,
  ): Promise<StockTrend[]> {
    return this.dataAggregationService.getStockSnapshotDailyTimeline(query);
  }

  /**
   * Aggregate stock hourly snapshot data.
   */
  @ApiOperation({ operationId: "takeStockSnapshot" })
  @ApiOkResponse({
    description: "Stock statistics result.",
    type: StockTrend,
  })
  @Post("stock-snapshots/@takeSnapshot")
  async takeStockSnapshot(): Promise<StockTrend> {
    return this.dataAggregationScheduleService.takeStockSnapshot(true, true);
  }

  @ApiOperation({ operationId: "previewStockSnapshot" })
  @ApiOkResponse({
    description: "Stock statistics result preview.",
    type: StockTrend,
  })
  @Get("stock-snapshots/@previewSnapshot")
  async previewStockSnapshot(): Promise<StockTrend> {
    return this.dataAggregationScheduleService.takeStockSnapshot(true, false);
  }

  @ApiOperation({ operationId: "createStockSnapshot" })
  @ApiOkResponse({
    description: "Created stock snapshot.",
    type: StockSnapshot,
  })
  @Post("stock-snapshots")
  async createStockSnapshot(
    @Body() createDto: CreateStockSnapshotDto,
  ): Promise<StockSnapshotDocument> {
    return this.dataAggregationService.createStockSnapshot(createDto);
  }

  @ApiOperation({ operationId: "listStockSnapshot" })
  @ApiOkResponse({
    description: "List stock snapshots.",
    type: [StockSnapshot],
  })
  @Get("stock-snapshots")
  async listStockSnapshot(
    @Query() query: ListStockSnapshotQuery,
    @Res() res: Response,
  ): Promise<StockSnapshotDocument[]> {
    const data = await this.dataAggregationService.listStockSnapshot(query);

    if (query._count) {
      const count = await this.dataAggregationService.countStockSnapshot(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  @ApiOperation({ operationId: "getStockSnapshot" })
  @ApiOkResponse({
    description: "Get stock snapshot.",
    type: StockSnapshot,
  })
  @Get("stock-snapshots/:id")
  async getStockSnapshot(
    @Param("id") id: string,
  ): Promise<StockSnapshotDocument> {
    const snapshot = await this.dataAggregationService.getStockSnapshot(id);
    if (!snapshot) {
      throw new NotFoundException({
        code: errCodes.STOCK_SNAPSHOT_NOT_FOUND,
        message: `Stock snapshot ${id} not found`,
        details: [
          {
            field: "id",
            message: `Stock snapshot ${id} not found`,
          },
        ],
      });
    }
    return snapshot;
  }

  @ApiOperation({ operationId: "updateStockSnapshot" })
  @ApiOkResponse({
    description: "Updated stock snapshot.",
    type: StockSnapshot,
  })
  @Patch("stock-snapshots/:id")
  async updateStockSnapshot(
    @Param("id") id: string,
    @Body() updateDto: UpdateStockSnapshotDto,
  ): Promise<StockSnapshotDocument> {
    const snapshot = await this.dataAggregationService.updateStockSnapshot(
      id,
      updateDto,
    );
    if (!snapshot) {
      throw new NotFoundException({
        code: errCodes.STOCK_SNAPSHOT_NOT_FOUND,
        message: `Stock snapshot ${id} not found`,
        details: [
          {
            field: "id",
            message: `Stock snapshot ${id} not found`,
          },
        ],
      });
    }
    return snapshot;
  }

  @ApiOperation({ operationId: "deleteSnapshot" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("stock-snapshots/:id")
  async delete(@Param("id") id: string): Promise<void> {
    await this.dataAggregationService.deleteStockSnapshot(id);
  }
}

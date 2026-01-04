import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { Cache } from "@repo/shared-module/common/cache.decorator";
import { Response } from "express";

import { DataAggAggregationService } from "./data-agg.aggregation.service";
import { DataAggService } from "./data-agg.service";
import { settings } from "../config/settings";
import { CharRankQuery } from "./dto/char-rank.dto";
import { CharStatsQuery } from "./dto/char-stats.dto";
import { CreateHourlyAggregationDto } from "./dto/create-hourly-aggregation.dto";
import { DailyTimelineQuery } from "./dto/daily-timeline.dto";
import { HourlyTimelineQuery } from "./dto/hourly-timeline.dto";
import { ListHourlyAggregation } from "./dto/list-hourly-aggregation.dto";
import { WeeklyTimelineQuery } from "./dto/weekly-timeline.dto";
import { CharRankResult } from "./entities/char-rank.result.entity";
import { CharStatsResult } from "./entities/char-stats.result.entity";
import { DailyTimelineResult } from "./entities/daily-timeline.result.entity";
import { HourlyAggregation } from "./entities/hourly-aggregation.entity";
import { HourlyTimelineResult } from "./entities/hourly-timeline.result.entity";
import { WeeklyTimelineAggResult } from "./entities/weekly-timeline.result.entity";

@ApiTags("data-aggregations")
@ApiBearerAuth()
@Controller("data-aggregations")
export class DataAggController {
  constructor(
    private readonly dataAggService: DataAggService,
    private readonly dataAggAggregationService: DataAggAggregationService,
  ) {}

  /**
   * Create hourly aggregate
   */
  @ApiOperation({ operationId: "createHourlyAggregation" })
  @ApiCreatedResponse({
    description: "The hourly aggregate has been successfully created.",
    type: HourlyAggregation,
  })
  @Post("hourly")
  createHourlyAggregation(@Body() createDto: CreateHourlyAggregationDto) {
    return this.dataAggService.createHourlyAggregation(createDto);
  }

  /**
   * List hourly aggregates
   */
  @ApiOperation({ operationId: "listHourlyAggregation" })
  @ApiOkResponse({
    description: "A paged array of hourly aggregate.",
    type: [HourlyAggregation],
  })
  @Get("hourly")
  async listHourlyAggregation(
    @Query() query: ListHourlyAggregation,
    @Res() res: Response,
  ) {
    const data = await this.dataAggService.listHourlyAggregation(query);

    if (query._count) {
      const count = await this.dataAggService.countHourlyAggregation(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Clear hourly aggregate
   */
  @ApiOperation({ operationId: "clearHourlyAggregation" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("hourly/@clear")
  async clearHourlyAggregation() {
    await this.dataAggService.clearHourlyAggregation();
  }

  /**
   * get character stats
   */
  @ApiOperation({ operationId: "getCharStats" })
  @ApiOkResponse({
    description: "get character stats",
    type: [CharStatsResult],
  })
  @Cache(false, settings.cache.charStats) // 角色统计缓存，不使用用户ID
  @Get("@charStats")
  async getCharStats(
    @Query() query: CharStatsQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const list = await this.dataAggAggregationService.getCharStats(query);
    const count = list.length;
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * get character rank
   */
  @ApiOperation({ operationId: "getCharRank" })
  @ApiOkResponse({
    description: "get characters rank",
    type: [CharRankResult],
  })
  @Cache(false, settings.cache.charRank) // 角色排行缓存，不使用用户ID
  @Get("@charRank")
  async charRank(
    @Query() query: CharRankQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const list = await this.dataAggAggregationService.getCharRank(query);
    const count = list.length;
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Get Daily Timeline
   */
  @ApiOperation({ operationId: "getDailyTimeline" })
  @ApiOkResponse({
    description: "Get Daily Timeline",
    type: [DailyTimelineResult],
  })
  @Cache(false, settings.cache.dailyTimeline) // 日时序图缓存，不使用用户ID
  @Get("@dailyTimeline")
  async getDailyTimeline(
    @Query() query: DailyTimelineQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const list = await this.dataAggAggregationService.getDailyTimeline(query);
    const count = list.length;
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * get hourly timeline
   */
  @ApiOperation({ operationId: "getHourlyTimeline" })
  @ApiOkResponse({
    description: "get hourly timeline",
    type: [HourlyTimelineResult],
  })
  @Cache(false, settings.cache.hourlyTimeline) // 小时时序图缓存，不使用用户ID
  @Get("@hourlyTimeline")
  async getHourlyTimeline(
    @Query() query: HourlyTimelineQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const list = await this.dataAggAggregationService.getHourlyTimeline(query);
    const count = list.length;
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * get weekly timeline
   */
  @ApiOperation({ operationId: "getWeeklyTimeline" })
  @ApiOkResponse({
    description: "get weekly timeline",
    type: [WeeklyTimelineAggResult],
  })
  @Cache(false, settings.cache.weeklyTimeline) // 周时序图缓存，不使用用户ID
  @Get("@weeklyTimeline")
  async getWeeklyTimeline(
    @Query() query: WeeklyTimelineQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const list = await this.dataAggAggregationService.getWeeklyTimeline(query);
    const count = list.length;
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }
}

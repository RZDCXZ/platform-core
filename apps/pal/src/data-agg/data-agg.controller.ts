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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import dayjs from '@repo/ts-utils/dayjs';
import { getFullHoursBetween } from '@repo/ts-utils/helpers';
import { Response } from 'express';

import { DataAggAggregationService } from './data-agg.aggregation.service';
import { DataAggScheduleService } from './data-agg.schedule.service';
import { DataAggService } from './data-agg.service';
import { AggHourlyAggregationDto } from './dto/agg-hourly-aggregation.dto';
import { CharRankQuery } from './dto/char-rank.dto';
import { CharStatsQuery } from './dto/char-stats.dto';
import { CreateHourlyAggregationDto } from './dto/create-hourly-aggregation.dto';
import { DailyTimelineQuery } from './dto/daily-timeline.dto';
import { HourlyTimelineQuery } from './dto/hourly-timeline.dto';
import { ListHourlyAggregation } from './dto/list-hourly-aggregation.dto';
import { WeeklyTimelineQuery } from './dto/weekly-timeline.dto';
import { CharRankResult } from './entities/char-rank.result.entity';
import { CharStatsResult } from './entities/char-stats.result.entity';
import { DailyTimelineResult } from './entities/daily-timeline.result.entity';
import { HourlyAggregation } from './entities/hourly-aggregation.entity';
import { HourlyTimelineResult } from './entities/hourly-timeline.result.entity';
import { WeeklyTimelineAggResult } from './entities/weekly-timeline.result.entity';

@ApiTags('data-aggregations')
@ApiBearerAuth()
@Controller('data-aggregations')
export class DataAggController {
  constructor(
    private readonly dataAggService: DataAggService,
    private readonly dataAggScheduleService: DataAggScheduleService,
    private readonly dataAggAggregationService: DataAggAggregationService,
  ) {}

  /**
   * Create hourly aggregate
   */
  @ApiOperation({ operationId: 'createHourlyAggregation' })
  @ApiCreatedResponse({
    description: 'The hourly aggregate has been successfully created.',
    type: HourlyAggregation,
  })
  @Post('hourly')
  createHourlyAggregation(@Body() createDto: CreateHourlyAggregationDto) {
    return this.dataAggService.createHourlyAggregation(createDto);
  }

  /**
   * List hourly aggregates
   */
  @ApiOperation({ operationId: 'listHourlyAggregation' })
  @ApiOkResponse({
    description: 'A paged array of hourly aggregate.',
    type: [HourlyAggregation],
  })
  @Get('hourly')
  async listHourlyAggregation(
    @Query() query: ListHourlyAggregation,
    @Res() res: Response,
  ) {
    const count = await this.dataAggService.countHourlyAggregation(query);
    const data = await this.dataAggService.listHourlyAggregation(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Clear hourly aggregate
   */
  @ApiOperation({ operationId: 'clearHourlyAggregation' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('hourly/@clear')
  async clearHourlyAggregation() {
    await this.dataAggService.clearHourlyAggregation();
  }

  /**
   * aggregate hourly aggregates
   */
  @ApiOperation({ operationId: 'aggregateHourlyEvent' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('hourly/@aggregate')
  async hourlyAggregation(@Body() params: AggHourlyAggregationDto) {
    const startTime =
      params.aggregate_gte ||
      dayjs().subtract(2, 'hour').startOf('hour').toDate();
    const endTime = params.aggregate_lte || dayjs().startOf('hour').toDate();

    const starts = getFullHoursBetween(startTime, endTime);

    for (const start of starts) {
      await this.dataAggScheduleService.pushHourlyAggregationTask(start);
    }
  }

  /**
   * get character stats
   */
  @ApiOperation({ operationId: 'getCharStats' })
  @ApiOkResponse({
    description: 'get character stats',
    type: [CharStatsResult],
  })
  @Get('@charStats')
  async getCharStats(@Query() query: CharStatsQuery, @Res() res: Response) {
    const list = await this.dataAggAggregationService.getCharStats(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * get character rank
   */
  @ApiOperation({ operationId: 'getCharRank' })
  @ApiOkResponse({
    description: 'get characters rank',
    type: [CharRankResult],
  })
  @Get('@charRank')
  async charRank(@Query() query: CharRankQuery, @Res() res: Response) {
    const list = await this.dataAggAggregationService.getCharRank(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * Get Daily Timeline
   */
  @ApiOperation({ operationId: 'getDailyTimeline' })
  @ApiOkResponse({
    description: 'Get Daily Timeline',
    type: [DailyTimelineResult],
  })
  @Get('@dailyTimeline')
  async getDailyTimeline(
    @Query() query: DailyTimelineQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggAggregationService.getDailyTimeline(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * get hourly timeline
   */
  @ApiOperation({ operationId: 'getHourlyTimeline' })
  @ApiOkResponse({
    description: 'get hourly timeline',
    type: [HourlyTimelineResult],
  })
  @Get('@hourlyTimeline')
  async getHourlyTimeline(
    @Query() query: HourlyTimelineQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggAggregationService.getHourlyTimeline(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * get weekly timeline
   */
  @ApiOperation({ operationId: 'getWeeklyTimeline' })
  @ApiOkResponse({
    description: 'get weekly timeline',
    type: [WeeklyTimelineAggResult],
  })
  @Get('@weeklyTimeline')
  async getWeeklyTimeline(
    @Query() query: WeeklyTimelineQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggAggregationService.getWeeklyTimeline(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * aggregate hourly data, for cron usage
   */
  @ApiOperation({ operationId: 'batchAggregateData' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('@batchAggregate')
  async batchAggregateData() {
    // 处理最近两个整点
    let startTime = dayjs().subtract(1, 'hour').startOf('hour').toDate();

    await this.dataAggScheduleService.aggregateData(startTime);
    startTime = dayjs().subtract(2, 'hour').startOf('hour').toDate();
    await this.dataAggScheduleService.aggregateData(startTime);
  }
}

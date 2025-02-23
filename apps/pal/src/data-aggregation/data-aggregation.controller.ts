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
import { Response } from 'express';

import { DataAggregationService } from './data-aggregation.service';
import { AggHourlyCharAggDto } from './dto/agg-hourly-character-aggregate.dto';
import { CharDailyRankAggQuery } from './dto/char-daily-rank.dto';
import { CreateHourlyCharAggDto } from './dto/create-hourly-character-aggregate.dto';
import { DailyTimelineAggQuery } from './dto/daily-timeline.dto';
import { HourlyTimelineAggQuery } from './dto/hourly-timeline.dto';
import { ListHourlyCharAggQuery } from './dto/list-hourly-character-aggregate.dto';
import { CharDailyRankAggResult } from './entities/char-daily-rank.result.entity';
import { CharRankAggResult } from './entities/char-rank.result.entity';
import { DailyTimelineAggResult } from './entities/daily-timeline.result.entity';
import { HourlyCharAgg } from './entities/hourly-character-aggregate.entity';
import { HourlyTimelineAggResult } from './entities/hourly-timeline.result.entity';

@ApiTags('data-aggregations')
@ApiBearerAuth()
@Controller('data-aggregations')
export class DataAggregationController {
  constructor(
    private readonly dataAggregationService: DataAggregationService,
  ) {}

  /**
   * Create hourly character aggregate
   */
  @ApiOperation({ operationId: 'createHourlyCharAgg' })
  @ApiCreatedResponse({
    description:
      'The hourly character aggregate has been successfully created.',
    type: HourlyCharAgg,
  })
  @Post('hourly-char-agg')
  createHourlyCharAgg(@Body() createDto: CreateHourlyCharAggDto) {
    return this.dataAggregationService.createHourlyCharAgg(createDto);
  }

  /**
   * List hourly character aggregates
   */
  @ApiOperation({ operationId: 'listHourlyCharAgg' })
  @ApiOkResponse({
    description: 'A paged array of hourly character aggregate.',
    type: [HourlyCharAgg],
  })
  @Get('hourly-char-agg')
  async listHourlyCharAgg(
    @Query() query: ListHourlyCharAggQuery,
    @Res() res: Response,
  ) {
    const count = await this.dataAggregationService.countHourlyCharAgg(query);
    const data = await this.dataAggregationService.listHourlyCharAgg(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Clear hourly character aggregate
   */
  @ApiOperation({ operationId: 'clearHourlyCharAgg' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('hourly-char-agg/@clear')
  async clearHourlyCharAgg() {
    await this.dataAggregationService.clearHourlyCharAgg();
  }

  /**
   * aggregate hourly character aggregates
   */
  @ApiOperation({ operationId: 'aggregateHourlyCharacterEvent' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('hourly-char-agg/@aggregate')
  async hourlyCharAgg(@Body() params: AggHourlyCharAggDto) {
    const startTime =
      params.aggregate_gte ||
      dayjs().subtract(2, 'hour').startOf('hour').toDate();
    const endTime = params.aggregate_lte || dayjs().startOf('hour').toDate();

    const starts = this.dataAggregationService.getStartOfHour(
      startTime,
      endTime,
    );

    for (const start of starts) {
      await this.dataAggregationService.pushHourlyCharAggTask(start);
    }
  }

  /**
   * get char daily rank
   */
  @ApiOperation({ operationId: 'aggregateCharDailyRank' })
  @ApiOkResponse({
    description: 'get char daily rank',
    type: [CharDailyRankAggResult],
  })
  @Get('hourly-char-agg/@charDailyRank')
  async getCharDailyRank(
    @Query() query: CharDailyRankAggQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggregationService.getCharDailyRank(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * get character rank
   */
  @ApiOperation({ operationId: 'aggregateCharRank' })
  @ApiOkResponse({
    description: 'get characters rank',
    type: [CharRankAggResult],
  })
  @Get('hourly-char-agg/@charRank')
  async getCharRank(@Res() res: Response) {
    const list = await this.dataAggregationService.getCharRank();
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * Get Daily Timeline
   */
  @ApiOperation({ operationId: 'aggregateDailyTimeline' })
  @ApiOkResponse({
    description: 'Get Daily Timeline',
    type: [DailyTimelineAggResult],
  })
  @Get('hourly-char-agg/@dailyTimeline')
  async getDailyTimeline(
    @Query() query: DailyTimelineAggQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggregationService.getDailyTimeline(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }

  /**
   * get hourly timeline
   */
  @ApiOperation({ operationId: 'aggregateHourlyTimeline' })
  @ApiOkResponse({
    description: 'get hourly timeline',
    type: [HourlyTimelineAggResult],
  })
  @Get('hourly-char-agg/@hourlyTimeline')
  async getHourlyTimeline(
    @Query() query: HourlyTimelineAggQuery,
    @Res() res: Response,
  ) {
    const list = await this.dataAggregationService.getHourlyTimeline(query);
    const count = list.length;
    res.set({ 'X-Total-Count': count.toString() }).json(list);
    return list;
  }
}

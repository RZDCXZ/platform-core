import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { StockHourlySnapshotDoc } from '../entities/stock-hourly-snapshot.entity';

const sortParams = getSortParams(StockHourlySnapshotDoc);

export class ListStockHourlySnapshotQuery extends OmitType(QueryDto, [
  '_sort',
]) {
  @IsOptional()
  @IsDateString()
  cutoffTime_gte?: string; // 起始日期

  @IsOptional()
  @IsDateString()
  cutoffTime_gt?: string; // 起始日期

  @IsOptional()
  @IsDateString()
  cutoffTime_lt?: string; // 起始日期

  @IsOptional()
  @IsDateString()
  cutoffTime_lte?: string; // 起始日期

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

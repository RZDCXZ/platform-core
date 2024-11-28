import { IsOptional, IsString } from 'class-validator';

import { IsValidDateString, IsValidTimezone } from 'src/common/validate';

export class StockStatsQuery {
  @IsOptional()
  @IsString()
  @IsValidDateString('YYYY-MM-DD')
  startTime?: string; // 起始日期，默认当天

  @IsOptional()
  @IsString()
  @IsValidDateString('YYYY-MM-DD')
  endTime?: string; // 结束日期，默认当天

  // 时区
  @IsOptional()
  @IsString()
  @IsValidTimezone()
  timezone?: string;
}

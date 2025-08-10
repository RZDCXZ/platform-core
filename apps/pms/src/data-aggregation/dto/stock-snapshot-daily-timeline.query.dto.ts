import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";

export class StockSnapshotDailyTimelineQuery {
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  startTime?: string; // 起始日期，默认当天

  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  endTime?: string; // 结束日期，默认当天

  // 时区
  @IsOptional()
  @IsString()
  @IsValidTimezone()
  timezone?: string;

  // 制造商编号
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  mfrNo?: number[];

  // 批次编号
  @IsString({ each: true })
  @IsOptional()
  lotNo?: string[];

  // 销售渠道编号
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  sellerNo?: number[];

  // 系列编号
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  seriesNo?: number[];

  // sku
  @IsString({ each: true })
  @IsOptional()
  sku?: string[];

  // 经销商
  @IsString({ each: true })
  @IsOptional()
  reseller?: string[];
}

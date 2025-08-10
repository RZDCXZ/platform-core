import { IsOptional, IsString } from "class-validator";

import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";

export class CharDailyRankAggQuery {
  // 起始时间大于
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  startTime?: string;

  // 结束时间小于
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  endTime?: string;

  @IsOptional()
  @IsString()
  @IsValidTimezone()
  timezone?: string;
}

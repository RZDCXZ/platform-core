import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";
import { IsOptional, IsString } from "class-validator";

export class HourlyTimelineAggQuery {
  // 起始时间大于，对应时区的时间字符串
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD HH")
  startTime?: string;

  // 结束时间小于，对应时区的时间字符串
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD HH")
  endTime?: string;

  // 时区，例如 Asia/Shanghai
  @IsOptional()
  @IsString()
  @IsValidTimezone()
  timezone?: string;
}

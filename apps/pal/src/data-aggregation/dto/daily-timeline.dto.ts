import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";
import { IsMongoId, IsOptional, IsString } from "class-validator";

export class DailyTimelineAggQuery {
  // 起始时间大于，对应时区的时间字符串
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  startTime?: string;

  // 结束时间小于，对应时区的时间字符串
  @IsOptional()
  @IsString()
  @IsValidDateString("YYYY-MM-DD")
  endTime?: string;

  // 角色 ID
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  @IsOptional()
  @IsString()
  @IsValidTimezone() // 自定义校验函数，使用 dayjs 来验证是否是有效的时区字符串
  timezone?: string;
}

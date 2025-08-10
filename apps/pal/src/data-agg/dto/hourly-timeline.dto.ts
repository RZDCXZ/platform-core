import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";
export class HourlyTimelineQuery {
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

  // 角色 ID
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  // 聊天主题 ID
  @IsOptional()
  @IsMongoId()
  chatTopicId?: string;

  // 用户 scope
  @IsOptional()
  @IsString({ each: true })
  userScopes?: string[];

  // 系列
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  series?: number[];
}

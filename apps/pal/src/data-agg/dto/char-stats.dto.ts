import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";

export class CharStatsQuery {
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

  // 时区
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

import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import {
  IsValidDateString,
  IsValidTimezone,
} from "@repo/shared-module/common/validate";

export class WeeklyTimelineQuery {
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

  @IsOptional()
  @IsString()
  @IsValidTimezone() // 自定义校验函数，使用 dayjs 来验证是否是有效的时区字符串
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

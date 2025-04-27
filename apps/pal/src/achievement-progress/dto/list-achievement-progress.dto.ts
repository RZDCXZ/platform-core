import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  AchievementProgress,
  AchievementProgressDoc,
} from "../entities/achievement-progress.entity";

import { UpdateAchievementProgressDto } from "./update-achievement-progress.dto";

const sortParams = getSortParams(AchievementProgress);

export class ListAchievementProgressQuery extends IntersectionType(
  PickType(UpdateAchievementProgressDto, [
    "uid",
    "achievementTypeId",
    "achievementId",
    "progress",
    "virtualDeviceId",
    "status",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
  PickType(AchievementProgressDoc, ["userScope"] as const),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 进度小于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  progress_lt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

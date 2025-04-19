import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppAchievementTypeDoc } from "../entities/achievement-type.entity";

const sortParams = getSortParams(PalAppAchievementTypeDoc);

export class PalAppListAchievementTypeQuery extends IntersectionType(
  PartialType(PickType(PalAppAchievementTypeDoc, ["name"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder_gt?: number;
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

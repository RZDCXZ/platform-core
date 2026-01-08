import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "../../common/query.dto";
import { getSortParams } from "../../common/sort";
import { AchievementTypeBaseDoc } from "../entities/achievement-type.entity";

const sortParams = getSortParams(AchievementTypeBaseDoc);
export class ListAchievementTypeQuery extends IntersectionType(
  PartialType(PickType(AchievementTypeBaseDoc, ["name"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, description: "名称 模糊查询" })
  name_like?: string;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ type: Number, required: false, description: "排序值" })
  displayOrder_gt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams, required: false, description: "排序参数" })
  _sort?: (typeof sortParams)[number];
}

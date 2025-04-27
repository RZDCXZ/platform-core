import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppPlanDoc } from "../entities/plan.entity";

const sortParams = getSortParams(PalAppPlanDoc);
export class PalAppListPlanQuery extends IntersectionType(
  PartialType(PickType(PalAppPlanDoc, ["name", "type", "period"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 套餐名 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 支付渠道
   */
  @IsOptional()
  @IsString({ each: true })
  channels?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

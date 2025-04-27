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

import { PalAppSubscriptionDoc } from "../entities/subscription.entity";

const sortParams = getSortParams(PalAppSubscriptionDoc);

export class PalAppListSubscriptionQuery extends IntersectionType(
  PartialType(PickType(PalAppSubscriptionDoc, ["channel", "status"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

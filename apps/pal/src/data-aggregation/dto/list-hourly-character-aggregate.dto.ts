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

import { CreateHourlyCharAggDto } from "./create-hourly-character-aggregate.dto";
import { HourlyCharAggDoc } from "../entities/hourly-character-aggregate.entity";

const sortParams = getSortParams(HourlyCharAggDoc);

export class ListHourlyCharAggQuery extends IntersectionType(
  PickType(PartialType(CreateHourlyCharAggDto), [] as const),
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

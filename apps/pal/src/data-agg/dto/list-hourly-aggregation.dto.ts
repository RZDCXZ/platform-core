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

import { HourlyAggregationDoc } from "../entities/hourly-aggregation.entity";

import { CreateHourlyAggregationDto } from "./create-hourly-aggregation.dto";

const sortParams = getSortParams(HourlyAggregationDoc);

export class ListHourlyAggregation extends IntersectionType(
  PickType(PartialType(CreateHourlyAggregationDto), [] as const),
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

import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateSeriesDto } from "./update-series.dto";
import { SeriesDoc } from "../entities/series.entity";

const sortParams = getSortParams(SeriesDoc);

export class ListSeriesQuery extends IntersectionType(
  UpdateSeriesDto,
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}

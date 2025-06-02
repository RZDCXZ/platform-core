import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { FigurineCardGenRecordDoc } from "../entities/figurine-card-gen-record.entity";

const sortParams = getSortParams(FigurineCardGenRecordDoc);

export class ListFigurineCardGenRecordQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
  PickType(FigurineCardGenRecordDoc, ["status"] as const),
) {
  /**
   * 按Id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 按figurineId筛选
   */
  @IsOptional()
  @IsMongoId()
  "figurineId"?: string;
  /**
   * 按characterId筛选
   */
  @IsOptional()
  @IsMongoId()
  "characterId"?: string;

  /**
   * 按描述模糊筛选
   */
  @IsOptional()
  @IsString()
  "description_like"?: string;
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

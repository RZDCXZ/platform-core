import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { FigurineDoc } from "../entities/figurine.entity";

const sortParams = getSortParams(FigurineDoc);

export class ListFigurineQuery extends OmitType(QueryDto, ["_sort"]) {
  /**
   * 按Id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 按角色Id筛选
   */
  @IsOptional()
  @IsMongoId()
  "characterId"?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 小塑像名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;
}

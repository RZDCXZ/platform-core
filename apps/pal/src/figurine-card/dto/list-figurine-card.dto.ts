import { ApiProperty, OmitType } from "@nestjs/swagger";
import {
  IsBooleanString,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { FigurineCardDoc } from "../entities/figurine-card.entity";

const sortParams = getSortParams(FigurineCardDoc);

export class ListFigurineCardQuery extends OmitType(QueryDto, ["_sort"]) {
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
   * 按角色Id筛选
   */
  @IsOptional()
  @IsMongoId()
  "characterId"?: string;

  /**
   * 按Code筛选
   */
  @IsOptional()
  @IsString()
  "code"?: string;

  /**
   * 按生成Id筛选
   */
  @IsOptional()
  @IsMongoId()
  "genRecordId"?: string;

  /**
   * 按使用者Id筛选
   */
  @IsOptional()
  @IsMongoId()
  "useBy"?: string;

  /**
   * 按是否兑换筛选
   */
  @IsOptional()
  @IsBooleanString()
  "useBy_exists"?: boolean;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDtoWithSoftDelete } from "src/common";
import { getSortParams } from "src/lib/sort";

import { FigurineCardDoc } from "../entities/figurine-card.entity";

const sortParams = getSortParams(FigurineCardDoc);

export class ListFigurineCardQuery extends OmitType(QueryDtoWithSoftDelete, [
  "_sort",
]) {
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
   * 使用时间 大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_gte?: Date;

  /**
   * 使用时间 大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_gt?: Date;

  /**
   * 使用时间 小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_lt?: Date;

  /**
   * 使用时间 小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

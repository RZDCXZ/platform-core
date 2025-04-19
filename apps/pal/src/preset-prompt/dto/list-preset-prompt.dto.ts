import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PresetPromptDoc } from "../entities/preset-prompt.entity";

import { UpdatePresetPromptDto } from "./update-preset-prompt.dto";

const sortParams = getSortParams(PresetPromptDoc);

export class ListPresetPromptQuery extends IntersectionType(
  PickType(UpdatePresetPromptDto, ["title"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title_like?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  prompt_like?: string;

  /**
   * 创建时间大于等于
   */
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_gte?: Date;

  /**
   * 创建时间大于
   */
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_gt?: Date;

  /**
   * 创建时间小于
   */
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_lt?: Date;

  /**
   * 创建时间小于等于
   */
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_lte?: Date;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder_gt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

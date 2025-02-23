import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppPresetPromptDoc } from '../entities/preset-prompt.entity';

const sortParams = getSortParams(PalAppPresetPromptDoc);

export class PalAppListPresetPromptQuery extends IntersectionType(
  PartialType(PickType(PalAppPresetPromptDoc, ['title'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title_like?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  prompt_like?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt?: Date;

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

import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppVoiceDoc } from '../entities/voice.entity';

const sortParams = getSortParams(PalAppVoiceDoc);
export class PalAppListVoiceQuery extends IntersectionType(
  PartialType(PickType(PalAppVoiceDoc, ['name'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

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

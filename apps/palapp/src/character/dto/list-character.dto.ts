import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsMongoId, IsNumber, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppCharacterDoc } from '../entities/character.entity';

const sortParams = getSortParams(PalAppCharacterDoc);

export class PalAppListCharacterQuery extends IntersectionType(
  PartialType(PickType(PalAppCharacterDoc, ['type', 'series'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  tagIds?: string[];

  /**
   * 预训练模型Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMId?: string;

  /**
   * 声音资源Id
   */
  @IsOptional()
  @IsMongoId()
  voiceId?: string;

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

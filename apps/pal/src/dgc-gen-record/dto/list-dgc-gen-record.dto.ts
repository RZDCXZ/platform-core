import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { DgcGenRecordDoc } from '../entities/dgc-gen-record.entity';

import { UpdateDgcGenRecordDto } from './update-dgc-gen-record.dto';

const sortParams = getSortParams(DgcGenRecordDoc);
export class ListDgcGenRecordQuery extends IntersectionType(
  PickType(UpdateDgcGenRecordDto, ['campaignId', 'tags'] as const),
  PickType(DgcGenRecordDoc, ['status'] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'createAt_gte'?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'createAt_gt'?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'createAt_lt'?: Date;

  /**
   * 创建时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'createAt_lte'?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

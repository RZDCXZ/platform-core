import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppUserCheckInRecordDoc } from '../entities/user-check-in-record.entity';

const sortParams = getSortParams(PalAppUserCheckInRecordDoc);
export class ListPalAppUserCheckInRecordQuery extends IntersectionType(
  PartialType(PickType(PalAppUserCheckInRecordDoc, ['type'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 打卡时间大于等于
   */
  @IsOptional()
  @IsString()
  day_gte?: string;

  /**
   * 打卡时间大于
   */
  @IsOptional()
  @IsString()
  day_gt?: string;

  /**
   * 打卡时间小于
   */
  @IsOptional()
  @IsString()
  day_lt?: string;

  /**
   * 打卡时间小于等于，左开右闭
   */
  @IsOptional()
  @IsString()
  day_lte?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

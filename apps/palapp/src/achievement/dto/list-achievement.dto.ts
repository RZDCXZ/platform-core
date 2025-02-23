import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppAchievementDoc } from '../entities/achievement.entity';

const sortParams = getSortParams(PalAppAchievementDoc);

export class PalAppListAchievementQuery extends IntersectionType(
  PartialType(PickType(PalAppAchievementDoc, ['name'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 分类
   */
  @IsOptional()
  @IsMongoId()
  achievementTypeId?: string;

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 开始时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_gte?: Date;

  /**
   * 开始时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_gt?: Date;

  /**
   * 开始时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_lt?: Date;

  /**
   * 开始时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_lte?: Date;

  /**
   * 结束时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_gte?: Date;

  /**
   * 结束时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_gt?: Date;

  /**
   * 结束时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_lt?: Date;

  /**
   * 结束时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_lte?: Date;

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

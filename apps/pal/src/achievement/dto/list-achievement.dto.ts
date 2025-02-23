import {
  ApiProperty,
  IntersectionType,
  OmitType,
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

import { AchievementDoc } from '../entities/achievement.entity';

import { UpdateAchievementDto } from './update-achievement.dto';

const sortParams = getSortParams(AchievementDoc);

export class ListAchievementQuery extends IntersectionType(
  PickType(UpdateAchievementDto, ['achievementTypeId', 'name'] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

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

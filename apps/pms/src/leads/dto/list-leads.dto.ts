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

import { LeadsDoc } from '../entities/leads.entity';

import { UpdateLeadsDto } from './update-leads.dto';

const sortParams = getSortParams(LeadsDoc);
export class ListLeadsQuery extends IntersectionType(
  PickType(UpdateLeadsDto, ['email'] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 邮箱 模糊查询
   */
  @IsOptional()
  @IsString()
  email_like?: string;

  /**
   * 订阅时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 订阅时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 订阅时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 订阅时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

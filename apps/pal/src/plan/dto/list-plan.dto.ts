import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PlanDoc } from '../entities/plan.entity';

import { UpdatePlanDto } from './update-plan.dto';

const sortParams = getSortParams(PlanDoc);
export class ListPlanQuery extends IntersectionType(
  PickType(UpdatePlanDto, ['name', 'type', 'period'] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 套餐名 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 支付渠道
   */
  @IsOptional()
  @IsString({ each: true })
  channels?: string[];
}

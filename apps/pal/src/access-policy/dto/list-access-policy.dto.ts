import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsMongoId, IsNumber, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { AccessPolicyDoc } from '../entities/access-policy.entity';

import { UpdateAccessPolicyDto } from './update-access-policy.dto';

const sortParams = getSortParams(AccessPolicyDoc);

export class ListAccessPolicyQuery extends IntersectionType(
  PickType(UpdateAccessPolicyDto, [
    'resource',
    'resourceType',
    'scope',
    'scopeLevel',
  ] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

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

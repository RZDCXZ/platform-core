import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { AccessPolicyDoc } from '../entities/access-policy.entity';

import { UpdateAccessPolicyDto } from './update-access-policy.dto';

const sortParams = getSortParams(AccessPolicyDoc);

export class ListAccessPolicyQuery extends IntersectionType(
  PickType(UpdateAccessPolicyDto, [
    'title',
    'resource',
    'resourceType',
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
   * filters数组的过滤条件，mongodb查询语句的json字符串
   */
  @IsOptional()
  @IsString()
  filters?: string;

  /**
   * scope
   */
  @IsOptional()
  @IsString({ each: true })
  scope?: string[];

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

  /**
   * 是否对resource进行populate
   */
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  enablePopulate?: boolean;
}

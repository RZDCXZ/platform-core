import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { MembershipDoc } from '../entities/membership.entity';

import { UpdateMembershipDto } from './update-membership.dto';

const sortParams = getSortParams(MembershipDoc);
export class ListMembershipQuery extends IntersectionType(
  PickType(UpdateMembershipDto, ['uid'] as const),
  OmitType(QueryDto, ['_sort']),
  PickType(MembershipDoc, ['userScope'] as const),
) {
  /**
   * 过期时间大于等于
   */
  @IsOptional()
  @IsString()
  expireAt_gte?: string;

  /**
   * 过期时间大于
   */
  @IsOptional()
  @IsString()
  expireAt_gt?: string;

  /**
   * 过期时间小于
   */
  @IsOptional()
  @IsString()
  expireAt_lt?: string;

  /**
   * 过期时间小于等于，左开右闭
   */
  @IsOptional()
  @IsString()
  expireAt_lte?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

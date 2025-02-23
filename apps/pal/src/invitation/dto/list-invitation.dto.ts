import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { InvitationDoc } from '../entities/invitation.entity';

import { CreateInvitationDto } from './create-invitation.dto';

const sortParams = getSortParams(InvitationDoc);

export class ListInvitationQuery extends IntersectionType(
  PickType(PartialType(CreateInvitationDto), ['virtualDeviceId'] as const),
  OmitType(QueryDto, ['_sort']),
  PickType(InvitationDoc, ['creatorScope'] as const),
) {
  @IsOptional()
  @IsString()
  createBy?: string;

  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 创建时间小于等于该时间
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

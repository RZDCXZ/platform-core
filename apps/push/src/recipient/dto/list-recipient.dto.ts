import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import {
  IsBooleanString,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateRecipientDto } from './update-recipient.dto';

const sortParams = getSortParams({});

export class ListRecipientQuery extends IntersectionType(
  PickType(UpdateRecipientDto, [
    'userId',
    'projectId',
    'email',
    'phone',
    'language',
    'deviceTokens',
    'lastActiveTime',
    'tags',
  ]),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 是否包含已删除的接收人
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的接收人
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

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

import { UpdateDeliveryRecordDto } from './update-delivery-record.dto';

const sortParams = getSortParams({});

export class ListDeliveryRecordQuery extends IntersectionType(
  PickType(UpdateDeliveryRecordDto, [
    'projectId',
    'messageId',
    'userId',
    'channel',
    'language',
    'providerId',
    'status',
    'deviceId',
    'platform',
    'retryCount',
    'sendAt',
    'deliveredAt',
    'readAt',
    'retryAt',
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
   * 是否包含已删除的投递记录
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的投递记录
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateChannelDto } from './update-channel.dto';

const sortParams = getSortParams({});

export class ListChannelQuery extends IntersectionType(
  PickType(UpdateChannelDto, [
    'projectId',
    'type',
    'status',
    'providerIds',
    'statusMessage',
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
   * 渠道名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'name_like'?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateResourceLabelDto } from './update-resource-label.dto';

const sortParams = getSortParams({});

export class ListResourceLabelQuery extends IntersectionType(
  PickType(UpdateResourceLabelDto, ['key', 'name']),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 合作伙伴id
   */
  @IsOptional()
  @IsMongoId()
  'partnerId'?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

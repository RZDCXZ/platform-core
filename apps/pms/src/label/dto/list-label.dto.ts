import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateLabelDto } from './update-label.dto';

const sortParams = getSortParams({});
export class ListLabelQuery extends IntersectionType(
  PickType(UpdateLabelDto, ['name', 'description']),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  'id'?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'name_like'?: string;

  /**
   * 描述 模糊查询
   */
  @IsOptional()
  @IsString()
  'description_like'?: string;

  /**
   * 标签key
   */
  @IsOptional()
  @IsString({ each: true })
  'key'?: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

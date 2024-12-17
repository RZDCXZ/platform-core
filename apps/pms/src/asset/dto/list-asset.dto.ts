import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateAssetDto } from './update-asset.dto';

const sortParams = getSortParams({});
export class ListAssetQuery extends IntersectionType(
  PickType(UpdateAssetDto, ['name', 'type', 'labelIds']),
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
   * 类型 前缀匹配
   */
  @IsOptional()
  @IsString()
  'type_start'?: string;

  /**
   * 类型 前缀不匹配
   */
  @IsOptional()
  @IsString({ each: true })
  'type_not_start'?: string | string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}

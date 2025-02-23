import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { ProductDoc } from '../entities/product.entity';

import { UpdateProductDto } from './update-product.dto';

const sortParams = getSortParams(ProductDoc);

export class ListProductQuery extends IntersectionType(
  PickType(UpdateProductDto, [
    'name',
    'spu',
    'code',
    'model',
    'barcode',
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
   * 按 sku 筛选
   */
  @IsOptional()
  @IsString({ each: true })
  sku?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}

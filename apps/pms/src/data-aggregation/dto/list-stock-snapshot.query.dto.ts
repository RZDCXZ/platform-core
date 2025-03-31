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

import { StockSnapshotDoc } from '../entities/stock-snapshot.entity';

import { CreateStockSnapshotDto } from './create-stock-snapshot.dto';

const sortParams = getSortParams(StockSnapshotDoc);

export class ListStockSnapshotQuery extends IntersectionType(
  PartialType(PickType(CreateStockSnapshotDto, ['cutoffTime'] as const)),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];

  /**
   * 制造商编号
   */
  @IsOptional()
  @IsString({ each: true })
  'mfrNo'?: string[];

  /**
   * IoT编号
   */
  @IsOptional()
  @IsString({ each: true })
  'lotNo'?: string[];

  /**
   * 销售商编号
   */
  @IsOptional()
  @IsString({ each: true })
  'sellerNo'?: string[];

  /**
   * 系列编号
   */
  @IsOptional()
  @IsString({ each: true })
  'seriesNo'?: string[];

  /**
   * SKU
   */
  @IsOptional()
  @IsString({ each: true })
  'sku'?: string[];

  /**
   * 经销商
   */
  @IsOptional()
  @IsString({ each: true })
  'reseller'?: string[];

  /**
   * 截止时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'cutoffTime_gte'?: Date;

  /**
   * 截止时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'cutoffTime_lte'?: Date;
}

import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { StockTxnDoc } from '../entities/stock-txn.entity';

const sortParams = getSortParams(StockTxnDoc);

export class ListStockTxnQuery extends IntersectionType(
  PartialType(
    PickType(StockTxnDoc, [
      'method',
      'type',
      'completeAt',
      'uid',
      'status',
    ] as const),
  ),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * ID精确查询
   */
  @IsOptional()
  @IsMongoId()
  id?: string;

  /**
   * 完成时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completeAt_gte?: Date;

  /**
   * 完成时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completeAt_gt?: Date;

  /**
   * 完成时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completeAt_lt?: Date;

  /**
   * 完成时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completeAt_lte?: Date;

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

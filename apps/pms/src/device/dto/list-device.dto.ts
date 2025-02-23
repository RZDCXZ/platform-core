import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';
import { StockTxnOutboundType } from 'src/stock-txn';

import { DeviceDoc, DeviceStockStatus } from '../entities/device.entity';

import { CreateDeviceDto } from './create-device.dto';

const sortParams = getSortParams(DeviceDoc);
export class ListDeviceQuery extends IntersectionType(
  PartialType(
    PickType(DeviceDoc, ['status', 'activateCity', 'guaranteeDays'] as const),
  ),
  PartialType(
    PickType(CreateDeviceDto, [
      'name',
      'sn',
      'sku',
      'mfrId',
      'seriesId',
      'sellerId',
      'genRecordId',
    ] as const),
  ),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  'id'?: string[];

  /**
   * 设备 eid
   */
  @IsOptional()
  @IsString({ each: true })
  'eid'?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'name_like'?: string;

  /**
   * 用户 id
   */
  @IsOptional()
  @IsString({ each: true })
  'uid'?: string[];

  /**
   * 激活时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'activateAt_gte'?: Date;

  /**
   * 激活时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'activateAt_gt'?: Date;

  /**
   * 激活时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'activateAt_lt'?: Date;

  /**
   * 激活时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'activateAt_lte'?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];

  /**
   * PMS状态
   */
  @IsOptional()
  @IsEnum(DeviceStockStatus)
  @ApiProperty({ enum: DeviceStockStatus, enumName: 'DeviceStockStatus' })
  'stockState.status'?: DeviceStockStatus;

  /**
   * 出入库类型
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({ enum: StockTxnOutboundType, enumName: 'StockTxnOutboundType' })
  'stockState.outboundType'?: StockTxnOutboundType;

  /**
   * 最新出入库时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'stockState.updateAt'?: Date;

  /**
   * 最新出入库时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'stockState.updateAt_gte'?: Date;

  /**
   * 最新出入库时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'stockState.updateAt_gt'?: Date;

  /**
   * 最新出入库时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'stockState.updateAt_lt'?: Date;

  /**
   * 最新出入库时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'stockState.updateAt_lte'?: Date;

  /**
   * 经销商ID
   */
  @IsOptional()
  @IsString()
  @IsMongoId()
  'stockState.reseller'?: string;

  /**
   * 销售订单号
   */
  @IsOptional()
  @IsString()
  'salesOrderNo'?: string;
}

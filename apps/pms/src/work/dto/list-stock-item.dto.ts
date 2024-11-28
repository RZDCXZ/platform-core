import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import {
  DeviceAbnormalState,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { getSortParams } from 'src/lib/sort';

import { StockItem } from '../entities/stock-item.entity';

const sortParams = getSortParams(StockItem);
export class ListStockItemQuery extends OmitType(QueryDto, ['_sort']) {
  // sn 批量查询
  @IsString({ each: true })
  @IsOptional()
  'sn'?: string[];

  // sku 批量查询
  @IsString({ each: true })
  @IsOptional()
  'sku'?: string[];

  // 生产批次批量查询
  @IsString({ each: true })
  @IsOptional()
  'mfrWeek'?: string[];

  // 销售状态批量查询
  @IsOptional()
  @IsEnum(DeviceStatus, { each: true })
  'status'?: string[];

  // 库存状态查询
  @IsOptional()
  @IsEnum(DeviceStockStatus, { each: true })
  'stockState.status'?: string[];

  // 经销商查询
  @IsString({ each: true })
  @IsOptional()
  'stockState.reseller'?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];

  /**
   * 异常状态
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({ type: [DeviceAbnormalState] })
  'abnormalStates'?: DeviceAbnormalState[];

  /**
   * 销售订单号
   */
  @IsOptional()
  @IsString({ each: true })
  'salesOrderNo'?: string[];
}

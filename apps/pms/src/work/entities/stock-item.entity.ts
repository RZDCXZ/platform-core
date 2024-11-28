import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import {
  DeviceAbnormalState,
  DeviceStatus,
  DeviceStockStatus,
} from 'src/device';
import { SortFields } from 'src/lib/sort';
import { StockTxnOutboundType } from 'src/stock-txn';

@SortFields(['statusUpdateAt', 'stockState.updateAt'])
export class StockItem {
  /**
   * SN 取值：device.sn
   */
  @IsNotEmpty()
  @IsString()
  sn: string;

  /**
   * SKU 取值：device.sku
   */
  @IsNotEmpty()
  @IsString()
  sku: string;

  /**
   * 销售渠道, 取值：device.seller.name
   */
  @IsNotEmpty()
  @IsString()
  sellerName: string;

  /**
   * 生产批次, 取值：device.mfrWeek
   */
  @IsOptional()
  @IsString()
  mfrWeek?: string;

  /**
   * 设备（销售）状态, 取值：device.status
   */
  @IsNotEmpty()
  @IsEnum(DeviceStatus)
  @ApiProperty({ enum: DeviceStatus, enumName: 'DeviceStatus' })
  status: DeviceStatus;
  /**
   * 设备（销售）状态更新时间, 取值：device.statusUpdateAt
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  statusUpdateAt?: Date;

  /**
   * 经销商, 取值 device.stockState.reseller.name
   */
  @IsNotEmpty()
  @IsString()
  stockResellerName?: string;

  /**
   * 出入库状态,取值 device.stockState.status
   */
  @IsNotEmpty()
  @IsEnum(DeviceStockStatus)
  @ApiProperty({ enum: DeviceStockStatus, enumName: 'DeviceStockStatus' })
  stockStatus: DeviceStockStatus;

  /**
   * 出入库状态更新时间,取值 device.stockState.updateAt
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  stockStatusUpdateAt: Date;

  /**
   * 出库类型, 取值 device.stockState.outboundType
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({ enum: StockTxnOutboundType, enumName: 'StockTxnOutboundType' })
  stockOutboundType?: StockTxnOutboundType;

  /**
   * 激活 IP, 取值 device.activeIp
   */
  @IsOptional()
  @IsString()
  activateIp?: string;

  /**
   * 异常状态
   */
  @IsOptional()
  @Type(() => Array<DeviceAbnormalState>)
  abnormalStates?: DeviceAbnormalState[];

  /**
   * 销售订单号
   */
  @IsOptional()
  @IsString()
  salesOrderNo?: string;
}

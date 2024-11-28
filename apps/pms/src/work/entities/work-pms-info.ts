import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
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
import { StockTxnOutboundType } from 'src/stock-txn';

export class WorkPmsInfo {
  /**
   * SKU是Stock Keeping Unit的缩写，即库存进出计量的基本单元，是分配给产品以便识别的唯一代码
   */
  @IsNotEmpty()
  @ApiProperty()
  sku: string;

  /**
   * 产品图片
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  productPicture: string;

  /**
   * 系列/模型 名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  seriesName: string;

  /**
   * 制造商名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  mfrName: string;

  /**
   * 销售渠道名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  sellerName: string;

  /**
   * 销售状态
   */
  @IsNotEmpty()
  @IsEnum(DeviceStatus)
  @ApiProperty({ enum: DeviceStatus, enumName: 'DeviceStatus' })
  status: DeviceStatus;

  /**
   * 库存状态
   */
  @IsNotEmpty()
  @IsEnum(DeviceStockStatus)
  @ApiProperty({
    enum: DeviceStockStatus,
    enumName: 'DeviceStockStatus',
    required: false,
  })
  stockStatus?: DeviceStockStatus;

  /**
   * 出库类型
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({
    enum: StockTxnOutboundType,
    enumName: 'StockTxnOutboundType',
    required: false,
  })
  outboundType: StockTxnOutboundType;

  /**
   * 异常状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(DeviceAbnormalState, { each: true })
  @ApiProperty({
    enum: DeviceAbnormalState, // 枚举的值
    enumName: 'DeviceAbnormalState', // 枚举的名称
    isArray: true, // 标记为数组
    description: 'The list of abnormal states of the device', // 描述
    required: false,
  })
  abnormalStates?: DeviceAbnormalState[];
}

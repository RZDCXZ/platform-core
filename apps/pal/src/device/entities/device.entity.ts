import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

export enum PalDeviceStatus {
  /**
   * 待生产
   */
  WAITING = 'WAITING',

  /**
   * 已出厂
   */
  SHIPPED = 'SHIPPED',

  /**
   * 已返厂
   */
  RETURNED = 'RETURNED',

  /**
   * 已销毁
   */
  DESTROYED = 'DESTROYED',
}

export class PalDeviceMfrDoc {
  /**
   * 生产商名称
   */
  @IsNotEmpty()
  @IsString()
  mfrName: string;

  /**
   * 生产商编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  mfrNo: number;
}
export class PalDeviceMfr extends IntersectionType(
  PalDeviceMfrDoc,
  MongoEntity,
) {}

export class PalDeviceSellerDoc {
  /**
   * 销售渠道名称
   */
  @IsNotEmpty()
  @IsString()
  sellerName: string;

  /**
   * 销售渠道编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  sellerNo: number;
}
export class PalDeviceSeller extends IntersectionType(
  PalDeviceSellerDoc,
  MongoEntity,
) {}

export class PalDeviceSeriesDoc {
  /**
   * 系列模型名称
   */
  @IsNotEmpty()
  @IsString()
  seriesName: string;

  /**
   * 系列模型编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  seriesNo: number;

  /**
   * 商业单位（business unit）
   */
  @IsNotEmpty()
  @IsString()
  bu: string;
}
export class PalDeviceSeries extends IntersectionType(
  PalDeviceSeriesDoc,
  MongoEntity,
) {}

@SortFields(['lastSeenAt'])
export class PalDeviceDoc {
  /**
   * 设备唯一标识
   */
  @IsNotEmpty()
  @IsString()
  eid: string;

  /**
   * 设备名称
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * SN
   */
  @IsNotEmpty()
  @IsString()
  sn: string;

  /**
   * SKU是Stock Keeping Unit的缩写，即库存进出计量的基本单元，是分配给产品以便识别的唯一代码
   */
  @IsNotEmpty()
  @IsString()
  sku: string;

  /**
   * 生产商
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: PalDeviceMfr })
  mfr?: PalDeviceMfr;

  /**
   * 生产批次
   */
  @IsOptional()
  @IsString()
  mfrWeek?: string;

  /**
   * 销售渠道
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: PalDeviceSeller })
  seller?: PalDeviceSeller;

  /**
   * 设备系列
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: PalDeviceSeries })
  series?: PalDeviceSeries;

  /**
   * 设备状态
   */
  @IsNotEmpty()
  @IsEnum(PalDeviceStatus)
  @ApiProperty({ enum: PalDeviceStatus, enumName: 'PalDeviceStatus' })
  status: PalDeviceStatus;

  /**
   * 设备状态变更说明
   */
  @IsOptional()
  @IsString()
  statUpdDesc?: string;

  /**
   * 激活时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activeAt?: Date;

  /**
   * 激活城市
   */
  @IsOptional()
  @IsString()
  activeCity?: string;

  /**
   * 激活时的 ip 地址
   */
  @IsOptional()
  @IsString()
  activeIp?: string;

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastSeenAt?: Date;

  /**
   * 最后活跃 IP
   */
  @IsOptional()
  @IsString()
  lastSeenIp?: string;

  /**
   * 批量生成 Id
   */
  @IsOptional()
  @IsString()
  genRecordId?: string;
}

export class PalDevice extends IntersectionType(PalDeviceDoc, MongoEntity) {}

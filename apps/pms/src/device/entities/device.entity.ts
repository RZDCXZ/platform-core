import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType, PickType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { DeviceMfr } from "src/device-mfr";
import { DeviceSeller } from "src/device-seller";
import { DeviceSeries } from "src/device-series";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { Reseller } from "src/reseller";
import { StockTxn, StockTxnOutboundType } from "src/stock-txn";

export enum DeviceStatus {
  /**
   * 待生产
   */
  WAITING = "WAITING",

  /**
   * 已出厂
   */
  SHIPPED = "SHIPPED",

  /**
   * 已返厂
   */
  RETURNED = "RETURNED",

  /**
   * 已销毁
   */
  DESTROYED = "DESTROYED",

  /**
   * 未指定
   */
  UNSPECIFIED = "UNSPECIFIED",
}

export enum DeviceStockStatus {
  /**
   * 出库
   */
  STOCK_OUT = "STOCK_OUT",

  /**
   * 入库
   */
  IN_STOCK = "IN_STOCK",
}

export enum DeviceAbnormalState {
  // 无异常
  NO_ABNORMAL = "NO_ABNORMAL",
  // 已退款但未收到
  REFUNDED_NO_RECEIVED = "REFUNDED_NO_RECEIVED",
  // 仅退款
  REFUND_ONLY = "REFUND_ONLY",
  // 发货异常
  ABNORMAL_SHIPPING = "ABNORMAL_SHIPPING",
  // 待发货
  PENDING_SHIPMENT = "PENDING_SHIPMENT",
  // 销毁后仍在使用
  IN_USE_AFTER_DESTRUCTION = "IN_USE_AFTER_DESTRUCTION",
  // 在库激活
  ACTIVED_BEFORE_SHIPPING = "ACTIVED_BEFORE_SHIPPING",
  // 销毁后被激活
  ACTIVED_AFTER_DESTRUCTION = "ACTIVED_AFTER_DESTRUCTION",
}

@Schema({ _id: false })
export class StockStateDoc {
  /**
   * PMS状态
   */
  @IsNotEmpty()
  @IsEnum(DeviceStockStatus)
  @ApiProperty({
    enum: DeviceStockStatus,
    enumName: "DeviceStockStatus",
  })
  @Prop()
  status: DeviceStockStatus;

  /**
   * 出库类型
   */
  @IsOptional()
  @IsEnum(StockTxnOutboundType)
  @ApiProperty({
    enum: StockTxnOutboundType,
    enumName: "StockTxnOutboundType",
  })
  @Prop()
  outboundType?: StockTxnOutboundType;

  /**
   * 最近出入库记录
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: StockTxn.name,
    autopopulate: true,
  })
  lastStockTxn: StockTxn;

  /**
   * 经销商
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Reseller.name,
    autopopulate: true,
  })
  reseller?: Reseller;

  @IsOptional()
  @IsString()
  @Prop()
  notes?: string;
}

export const StockStateSchema = helper(
  SchemaFactory.createForClass(StockStateDoc),
);
export class StockState extends IntersectionType(
  StockStateDoc,
  PickType(MongoEntity, ["createAt", "updateAt"]),
) {}
// auto populate
StockStateSchema.plugin(autopopulate);

@Schema()
@SortFields(["lastSeeAt", "stockState.updateAt"])
export class DeviceDoc {
  /**
   * 设备唯一标识
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  eid: string;

  /**
   * 设备名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * SN
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sn: string;

  /**
   * SKU是Stock Keeping Unit的缩写，即库存进出计量的基本单元，是分配给产品以便识别的唯一代码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sku: string;

  /**
   * 生产商
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceMfr.name,
    autopopulate: true,
  })
  mfr?: DeviceMfr;

  /**
   * 生产批次
   */
  @IsOptional()
  @IsString()
  @Prop()
  mfrWeek?: string;

  /**
   * 销售渠道
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceSeller.name,
    autopopulate: true,
  })
  seller?: DeviceSeller;

  /**
   * 设备系列
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceSeries.name,
    autopopulate: true,
  })
  series?: DeviceSeries;

  /**
   * 设备状态
   */
  @IsNotEmpty()
  @IsEnum(DeviceStatus)
  @ApiProperty({
    enum: DeviceStatus,
    enumName: "DeviceStatus",
  })
  @Prop()
  status: DeviceStatus;

  /**
   * 设备状态变更说明
   */
  @IsOptional()
  @IsString()
  @Prop()
  statUpdDesc?: string;

  /**
   * 激活时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  activateAt?: Date;

  /**
   * 激活城市
   */
  @IsOptional()
  @IsString()
  @Prop()
  activateCity?: string;

  /**
   * 激活时的 ip 地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  activateIp?: string;

  /**
   * 最后活跃时间
   * 这部分依赖 Agent 更新
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  lastSeenAt?: Date;

  /**
   * 最后活跃 IP
   * 这部分依赖 Agent 更新
   */
  @IsOptional()
  @IsString()
  @Prop()
  lastSeenIp?: string;

  /**
   * 销毁时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  destroyAt?: Date;

  /**
   * 批量生成 Id
   */
  @IsOptional()
  @IsString()
  @Prop()
  genRecordId?: string;

  /**
   * 保修天数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  guaranteeDays?: number;

  /**
   * 出入库状态
   */
  @IsOptional()
  @Type(() => StockState)
  @Prop({ type: StockStateSchema })
  stockState?: StockState;

  /**
   * 设备（销售）状态更新时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  statusUpdateAt?: Date;

  /**
   * 异常状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(DeviceAbnormalState, { each: true })
  @ApiProperty({
    enum: DeviceAbnormalState, // 枚举的值
    enumName: "DeviceAbnormalState", // 枚举的名称
    isArray: true, // 标记为数组
    description: "The list of abnormal states of the device", // 描述
  })
  @Prop({ default: [] })
  abnormalStates?: DeviceAbnormalState[];

  /**
   * 销售订单号
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Prop()
  salesOrderNo?: string[];

  /**
   * IMEI numbers associated with the device
   */
  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    description: "IMEI numbers associated with the device",
    example: ["867322040001234", "867322040001235"],
    type: [String],
  })
  @Prop({ default: [] })
  imei?: string[];
}

export const DeviceSchema = helper(SchemaFactory.createForClass(DeviceDoc));
export class Device extends IntersectionType(DeviceDoc, MongoEntity) {}
export type DeviceDocument = Device & Document;

// sn / eid 唯一索引
DeviceSchema.index({ sn: 1 }, { unique: true });
DeviceSchema.index({ eid: 1 }, { unique: true });
DeviceSchema.index({ salesOrderNo: 1 });

// auto populate
DeviceSchema.plugin(autopopulate);

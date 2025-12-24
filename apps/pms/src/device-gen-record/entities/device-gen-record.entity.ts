import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { DeviceMfr } from "src/device-mfr";
import { DeviceSeller } from "src/device-seller";
import { DeviceSeries } from "src/device-series";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum DeviceGenRecordStatus {
  /**
   * 正在生成
   */
  DOING = "DOING",

  /**
   * 生成完成
   */
  DONE = "DONE",

  /**
   * 生成失败
   */
  ERROR = "ERROR",
}

export enum DeviceGenRecordType {
  /**
   * 生产模式
   */
  PRODUCTION = "PRODUCTION",

  /**
   * 返厂模式
   */
  RESET = "RESET",
}

@Schema()
export class DeviceGenRecordDoc {
  /**
   * 生产商
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceMfr.name,
    autopopulate: true,
  })
  mfr: DeviceMfr;

  /**
   * 系列
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceSeries.name,
    autopopulate: true,
  })
  series: DeviceSeries;

  /**
   * 销售渠道
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: DeviceSeller.name,
    autopopulate: true,
  })
  seller: DeviceSeller;

  /**
   * 生产批次
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  mfrWeek: string;

  /**
   * SKU是Stock Keeping Unit的缩写，即库存进出计量的基本单元，是分配给产品以便识别的唯一代码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sku: string;

  /**
   * 生成数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Prop()
  quantity: number;

  /**
   * 生成时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  genAt?: Date;

  /**
   * 生成状态
   */
  @IsOptional()
  @IsEnum(DeviceGenRecordStatus)
  @ApiProperty({
    enum: DeviceGenRecordStatus,
    enumName: "DeviceGenRecordStatus",
  })
  @Prop({ default: DeviceGenRecordStatus.DOING })
  status?: string;

  /**
   * 保修天数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  guaranteeDays?: number;

  /**
   * 生成类型
   */
  @IsOptional()
  @IsEnum(DeviceGenRecordType)
  @ApiProperty({
    enum: DeviceGenRecordType,
    enumName: "DeviceGenRecordType",
  })
  @Prop({ default: DeviceGenRecordType.PRODUCTION })
  type: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;
}

export const DeviceGenRecordSchema = helper(
  SchemaFactory.createForClass(DeviceGenRecordDoc),
);
export class DeviceGenRecord extends IntersectionType(
  DeviceGenRecordDoc,
  MongoEntity,
) {}
export type DeviceGenRecordDocument = DeviceGenRecord & Document;

// auto populate
DeviceGenRecordSchema.plugin(autopopulate);

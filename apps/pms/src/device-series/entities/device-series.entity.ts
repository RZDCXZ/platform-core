import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class DeviceSeriesDoc {
  /**
   * 系列模型名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  seriesName: string;

  /**
   * 系列模型编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop({ unique: true })
  seriesNo: number;

  /**
   * 商业单位（business unit）
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  bu: string;

  /**
   * SKU
   */
  @IsOptional()
  @IsString()
  @Prop()
  sku?: string;

  /**
   * 功能列表
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  capatibilities?: string[];
}

export const DeviceSeriesSchema = helper(
  SchemaFactory.createForClass(DeviceSeriesDoc),
);

// 添加 seriesName 和 bu 的联合唯一索引
DeviceSeriesSchema.index(
  {
    seriesName: 1,
    bu: 1,
  },
  { unique: true },
);

export class DeviceSeries extends IntersectionType(
  DeviceSeriesDoc,
  MongoEntity,
) {}
export type DeviceSeriesDocument = DeviceSeries & Document;

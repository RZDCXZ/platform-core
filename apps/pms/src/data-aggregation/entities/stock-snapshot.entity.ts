import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@SortFields(["cutoffTime"])
@Schema()
export class StockSnapshotDoc {
  // 截止时间
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  cutoffTime: Date;

  // 制造商编号
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  mfrNo: number;

  // 批次编号 device中的mfrWeek
  @IsNotEmpty()
  @IsString()
  @Prop()
  lotNo: string;

  // 销售渠道编号
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  sellerNo: number;

  // 系列编号
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  seriesNo: number;

  // sku
  @IsOptional()
  @IsString()
  @Prop()
  sku?: string;

  // 经销商
  @IsOptional()
  @IsString()
  @Prop()
  reseller?: string;

  // 可销售数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  availableStock: number;

  // 待销毁数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  toBeDestroyed: number;

  // 已经销毁数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  destroyed: number;

  // 待收货数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  toBeReceived: number;

  // 异常出货数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  abnormalShipped: number;

  // 待发货数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  toBeShipped: number;

  // 仅退款数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  refundOnly: number;

  // 销毁后仍在使用数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  usedAfterDestroyed: number;

  // 未出场数量
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  unAvailableStock: number;
}

export const StockSnapshotSchema = helper(
  SchemaFactory.createForClass(StockSnapshotDoc),
);

export class StockSnapshot extends IntersectionType(
  StockSnapshotDoc,
  MongoEntity,
) {}
export type StockSnapshotDocument = StockSnapshot & Document;

StockSnapshotSchema.index(
  {
    cutoffTime: 1,
    mfrNo: 1,
    lotNo: 1,
    sellerNo: 1,
    seriesNo: 1,
    sku: 1,
    reseller: 1,
  },
  { unique: true },
);

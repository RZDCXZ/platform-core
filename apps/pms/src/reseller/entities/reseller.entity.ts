import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { StockTxn } from "src/stock-txn";

@Schema()
export class ResellerDoc {
  /**
   * 名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 业务单元
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  bu: string;

  /**
   * 最近出库记录
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: StockTxn.name,
    autopopulate: true,
  })
  lastOutboundTxn?: StockTxn;

  /**
   * 最近出库数量
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  @Type(() => Number)
  lastOutboundQty?: number;

  /**
   * 最近出库时间
   */
  @IsOptional()
  @IsDate()
  @Prop()
  @Type(() => Date)
  lastOutboundAt?: Date;

  /**
   * 总出库数量
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  @Type(() => Number)
  totalOutboundQty?: number;
}

export const ResellerSchema = helper(SchemaFactory.createForClass(ResellerDoc));
export class Reseller extends IntersectionType(ResellerDoc, MongoEntity) {}
export type ResellerDocument = Reseller & Document;

ResellerSchema.plugin(autopopulate);
ResellerSchema.index(
  {
    name: 1,
    bu: 1,
  },
  { unique: true },
);

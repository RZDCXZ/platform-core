import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { GeneralCampaign } from "src/general-campaign";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum GicGenRecordStatus {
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

@Schema()
export class GicGenRecordDoc {
  /**
   * 促销
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: GeneralCampaign.name,
    autopopulate: true,
  })
  generalCampaign: GeneralCampaign;

  /**
   * 销售渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  deviceSellerId: string;

  /**
   * 制造商 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  deviceMfrId: string;

  /**
   * 批次
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  week: string;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  tags?: string[];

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
   * 生成状态
   */
  @IsOptional()
  @IsEnum(GicGenRecordStatus)
  @ApiProperty({
    enum: GicGenRecordStatus,
    enumName: "GicGenRecordStatus",
  })
  @Prop({ default: GicGenRecordStatus.DOING })
  status?: string;

  /**
   * 禁用数量
   */
  @Prop({ default: 0 })
  inactiveCount?: number;
}

export const GicGenRecordSchema = helper(
  SchemaFactory.createForClass(GicGenRecordDoc),
);
export class GicGenRecord extends IntersectionType(
  GicGenRecordDoc,
  MongoEntity,
) {}
export type GicGenRecordDocument = GicGenRecord & Document;

// auto populate
GicGenRecordSchema.plugin(autopopulate);

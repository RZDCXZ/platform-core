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

import { Campaign } from "src/campaign";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum DgcGenRecordStatus {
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
export class DgcGenRecordDoc {
  /**
   * 促销
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Campaign.name,
    autopopulate: true,
  })
  campaign: Campaign;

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

  @IsOptional()
  @IsEnum(DgcGenRecordStatus)
  @ApiProperty({
    enum: DgcGenRecordStatus,
    enumName: "DgcGenRecordStatus",
  })
  @Prop({ default: DgcGenRecordStatus.DOING })
  status?: string;
}

export const DgcGenRecordSchema = helper(
  SchemaFactory.createForClass(DgcGenRecordDoc),
);
export class DgcGenRecord extends IntersectionType(
  DgcGenRecordDoc,
  MongoEntity,
) {}
export type DgcGenRecordDocument = DgcGenRecord & Document;

// auto populate
DgcGenRecordSchema.plugin(autopopulate);

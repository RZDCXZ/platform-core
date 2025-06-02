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

import { Figurine } from "src/figurine";
import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

export enum FigurineCardGenRecordStatus {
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
export class FigurineCardGenRecordDoc extends MongoBaseDoc {
  /**
   * figurine ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Figurine.name,
    autopopulate: true,
  })
  figurine: Figurine;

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
  @IsEnum(FigurineCardGenRecordStatus)
  @ApiProperty({
    enum: FigurineCardGenRecordStatus,
    enumName: "FigurineCardGenRecordStatus",
  })
  @Prop({ default: FigurineCardGenRecordStatus.DOING })
  status?: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;
}

export const FigurineCardGenRecordSchema = helper(
  SchemaFactory.createForClass(FigurineCardGenRecordDoc),
);
export class FigurineCardGenRecord extends IntersectionType(
  FigurineCardGenRecordDoc,
  MongoEntity,
) {}
export type FigurineCardGenRecordDocument = FigurineCardGenRecord & Document;

// auto populate
FigurineCardGenRecordSchema.plugin(autopopulate);

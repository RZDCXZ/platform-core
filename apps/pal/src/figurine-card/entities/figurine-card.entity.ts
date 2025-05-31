import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Figurine } from "src/figurine";
import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
@Schema()
export class FigurineCardDoc extends MongoBaseDoc {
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
   * code 唯一键
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  code: string;

  /**
   * 使用时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  useAt?: Date;
  /**
   * 使用者ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  useBy?: string;

  /**
   * 生成记录ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  genRecordId?: string;

  /**
   * UFT ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  uftId?: string;
}

export const FigurineCardSchema = helper(
  SchemaFactory.createForClass(FigurineCardDoc),
);
export class FigurineCard extends IntersectionType(
  FigurineCardDoc,
  MongoEntity,
) {}
export type FigurineCardDocument = FigurineCard & Document;

// auto populate
FigurineCardSchema.plugin(autopopulate);

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

@Schema()
export class SeriesDoc extends MongoBaseDoc {
  /**
   * 设备系列编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop({ unique: true })
  @ApiProperty({
    description: "设备系列编号",
  })
  seriesCode: number;

  /**
   * 构建源 示例:h200-s3
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "构建源 示例:h200-s3",
  })
  depot: string;

  /**
   * 最小支持版本
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    description: "最小支持版本",
  })
  firmwareMin?: string;

  /**
   * 边缘版本
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    description: "边缘版本",
  })
  firmwareEdge?: string;
}

export const SeriesSchema = helper(SchemaFactory.createForClass(SeriesDoc));
export class Series extends IntersectionType(SeriesDoc, MongoEntity) {}
export type SeriesDocument = Series & Document;

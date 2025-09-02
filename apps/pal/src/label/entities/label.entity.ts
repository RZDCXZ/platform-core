import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsHexColor, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class LabelDoc {
  /**
   * 标签名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, description: "标签名称", required: true })
  @Prop({ unique: true })
  name!: string;

  /**
   * 标签颜色
   *
   * 格式 #hexstring
   *
   * @example #ffffff
   */
  @IsNotEmpty()
  @IsHexColor()
  @ApiProperty({ type: String, description: "标签颜色", required: true })
  @Prop()
  color!: string;

  /**
   * 标签描述
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, description: "标签描述", required: false })
  @Prop()
  description?: string;
}

export const LabelSchema = helper(SchemaFactory.createForClass(LabelDoc));
export class Label extends IntersectionType(LabelDoc, MongoEntity) {}
export type LabelDocument = Label & Document;

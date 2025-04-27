import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsHexColor, IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class TagDoc {
  /**
   * 标签名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  name: string;

  /**
   * 标签颜色
   *
   * 格式 #hexstring
   *
   * @example #ffffff
   */
  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  color: string;
}

export const TagSchema = helper(SchemaFactory.createForClass(TagDoc));
export class Tag extends IntersectionType(TagDoc, MongoEntity) {}
export type TagDocument = Tag & Document;

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class MarkdownContentDoc {
  /**
   * 文档名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 文档内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content: string;
}

export const MarkdownContentSchema = helper(
  SchemaFactory.createForClass(MarkdownContentDoc),
);
export class MarkdownContent extends IntersectionType(
  MarkdownContentDoc,
  MongoEntity,
) {}
export type MarkdownContentDocument = MarkdownContent & Document;

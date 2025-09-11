import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsArray, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

// 单条问答
@Schema({ _id: false })
export class FaqItemDoc {
  @IsOptional()
  @IsString()
  @Prop()
  question?: string;

  @IsOptional()
  @IsString()
  @Prop()
  answer?: string;
}

export const FaqItemSchema = SchemaFactory.createForClass(FaqItemDoc);
export class FaqItem extends FaqItemDoc {}

// 包含分类的多条问答
@Schema({ _id: false })
export class FaqSectionDoc {
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;

  @IsOptional()
  @IsArray()
  @Prop({ type: [FaqItemSchema] })
  items?: FaqItem[];
}

export const FaqSectionSchema = SchemaFactory.createForClass(FaqSectionDoc);
export class FaqSection extends FaqSectionDoc {}

// FAQ 内容
@Schema({ strict: false })
export class FaqPageDoc extends BaseWebsiteContentDoc {
  @IsOptional()
  @IsArray()
  @Prop({ type: [FaqSectionSchema] })
  content?: FaqSection[];
}

export const FaqPageSchema = helper(SchemaFactory.createForClass(FaqPageDoc));
export class FaqPage extends IntersectionType(FaqPageDoc, MongoEntity) {}
export type FaqPageDocument = FaqPage & Document;

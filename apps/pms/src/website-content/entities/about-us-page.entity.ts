import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema({ _id: false })
export class AboutUsImageDoc {
  /**
   * 配图-图片地址-网页端
   */
  @IsOptional()
  @IsString()
  @Prop()
  webUrl?: string;

  /**
   * 配图-图片地址-移动端
   */
  @IsOptional()
  @IsString()
  @Prop()
  mobileUrl?: string;
}

export const AboutUsImageSchema = SchemaFactory.createForClass(AboutUsImageDoc);
export class AboutUsImage extends AboutUsImageDoc {}

@Schema()
export class AboutUsPageDoc extends BaseWebsiteContentDoc {
  /**
   * 配图
   */
  @IsOptional()
  @Type(() => AboutUsImage)
  @Prop({ type: AboutUsImageSchema })
  image?: AboutUsImage;
}
export const AboutUsPageSchema = helper(
  SchemaFactory.createForClass(AboutUsPageDoc),
);
export class AboutUsPage extends IntersectionType(
  AboutUsPageDoc,
  MongoEntity,
) {}
export type AboutUsPageDocument = AboutUsPage & Document;

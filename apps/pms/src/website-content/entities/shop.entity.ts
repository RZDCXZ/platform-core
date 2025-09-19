import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema()
export class ShopDoc extends BaseWebsiteContentDoc {
  /**
   * 天猫商店链接
   */
  @IsOptional()
  @IsString()
  @Prop()
  tmallUrl?: string;

  /**
   * 天猫商店二维码
   */
  @IsOptional()
  @IsString()
  @Prop()
  tmallQr?: string;

  /**
   * 抖音口令
   */
  @IsOptional()
  @IsString()
  @Prop()
  tikTokCommand?: string;

  /**
   * 抖音二维码
   */
  @IsOptional()
  @IsString()
  @Prop()
  tikTokQr?: string;

  /**
   * 官方商城链接
   */
  @IsOptional()
  @IsString()
  @Prop()
  officialUrl?: string;

  /**
   * 官方商城二维码
   */
  @IsOptional()
  @IsString()
  @Prop()
  officialQr?: string;
}

export const ShopSchema = helper(SchemaFactory.createForClass(ShopDoc));
export class Shop extends IntersectionType(ShopDoc, MongoEntity) {}
export type ShopDocument = Shop & Document;

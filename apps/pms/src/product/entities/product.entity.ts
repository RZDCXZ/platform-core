import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class ProductDoc {
  /**
   * 商品名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * SPU
   */
  @IsOptional()
  @IsString()
  @Prop()
  spu?: string;

  /**
   * SKU
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sku: string;

  /**
   * 物料号
   */
  @IsOptional()
  @IsString()
  @Prop({ unique: true, sparse: true })
  code?: string;

  /**
   * 型号
   */
  @IsOptional()
  @IsString()
  @Prop()
  model?: string;

  /**
   * 条形编码
   */
  @IsOptional()
  @IsString()
  @Prop()
  barcode?: string;

  /**
   * 商品图片
   */
  @IsOptional()
  @IsString()
  @Prop()
  picture?: string;
}

export const ProductSchema = helper(SchemaFactory.createForClass(ProductDoc));
export class Product extends IntersectionType(ProductDoc, MongoEntity) {}
export type ProductDocument = Product & Document;

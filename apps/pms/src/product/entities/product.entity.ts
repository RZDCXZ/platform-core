import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { MediaAssets } from "src/common/media-assets.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export class ProductMediaAssets {
  /**
   * 聚焦图标
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  focusIcon?: MediaAssets;

  /**
   * 图标
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  icon?: MediaAssets;

  /**
   * 灰色图标
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  greyIcon?: MediaAssets;

  /**
   * 正面
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  portrait?: MediaAssets;

  /**
   * 45º 角
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  portraitAlt?: MediaAssets;

  /**
   * 配对
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  pairing?: MediaAssets;

  /**
   * 产品说明
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  description?: MediaAssets;
}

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
  @Prop({
    unique: true,
    sparse: true,
  })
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

  /**
   * 商业单位（business unit）
   */
  @IsOptional()
  @IsString()
  @Prop()
  bu?: string;

  /**
   * 主题颜色
   */
  @IsOptional()
  @IsString()
  @Prop()
  themeCssColor?: string;

  /**
   * 功能列表
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  capatibilities?: string[];

  /**
   * 保修天数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  guaranteeDays?: number;

  /**
   * 媒体资源
   */
  @IsOptional()
  @Prop({ type: ProductMediaAssets })
  media?: ProductMediaAssets;
}

export const ProductSchema = helper(SchemaFactory.createForClass(ProductDoc));
export class Product extends IntersectionType(ProductDoc, MongoEntity) {}
export type ProductDocument = Product & Document;

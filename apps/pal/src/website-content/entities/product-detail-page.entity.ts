import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema({ _id: false })
export class ProductDetailDoc {
  @IsOptional()
  @IsString()
  @Prop()
  videoUrl?: string;
}

export const ProductDetailSchema =
  SchemaFactory.createForClass(ProductDetailDoc);
export class ProductDetail extends ProductDetailDoc {}

@Schema({ strict: false })
export class ProductDetailPageDoc {
  @IsOptional()
  @Type(() => ProductDetail)
  @Prop({ type: ProductDetailSchema })
  hero?: ProductDetail;

  @IsNotEmpty()
  @IsString()
  @Prop()
  langCode: string;
}

export const ProductDetailPageSchema = helper(
  SchemaFactory.createForClass(ProductDetailPageDoc),
);
export class ProductDetailPage extends IntersectionType(
  ProductDetailPageDoc,
  MongoEntity,
) {}
export type ProductDetailPageDocument = ProductDetailPage & Document;

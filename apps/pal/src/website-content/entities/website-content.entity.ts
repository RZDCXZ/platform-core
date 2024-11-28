import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

export enum WebsiteContentKey {
  ABOUT_US = 'ABOUT_US',
  APPLICATION = 'APPLICATION',
  FAQ = 'FAQ',
  HOME = 'HOME',
  PRODUCT_DETAIL = 'PRODUCT_DETAIL',
}

export const ListQueryKey = {
  'about-us-page': WebsiteContentKey.ABOUT_US,
  'application-page': WebsiteContentKey.APPLICATION,
  'faq-page': WebsiteContentKey.FAQ,
  'home-page': WebsiteContentKey.HOME,
  'product-detail-page': WebsiteContentKey.PRODUCT_DETAIL,
};

@Schema({ discriminatorKey: 'key', strict: false })
export class WebsiteContentDoc {
  @IsNotEmpty()
  @IsEnum(WebsiteContentKey)
  @ApiProperty({ enum: WebsiteContentKey, enumName: 'WebsiteContentKey' })
  @Prop()
  key: string;
}

export const WebsiteContentSchema = helper(
  SchemaFactory.createForClass(WebsiteContentDoc),
);
export class WebsiteContent extends IntersectionType(
  WebsiteContentDoc,
  MongoEntity,
) {}
export type WebsiteContentDocument = WebsiteContent & Document;

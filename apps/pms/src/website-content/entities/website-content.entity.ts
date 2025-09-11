import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum WebsiteContentStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
}

@Schema()
export class BaseWebsiteContentDoc {
  /**
   * 内容状态
   */
  @IsNotEmpty()
  @IsEnum(WebsiteContentStatus)
  @ApiProperty({
    enum: WebsiteContentStatus,
    enumName: "WebsiteContentStatus",
    default: WebsiteContentStatus.PUBLISHED,
  })
  @Prop({ default: WebsiteContentStatus.PUBLISHED, enum: WebsiteContentStatus })
  status: WebsiteContentStatus;

  /**
   * 语言编码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  langCode: string;
}

export enum WebsiteContentKey {
  ABOUT_US = "ABOUT_US",
  APPLICATION = "APPLICATION",
  FAQ = "FAQ",
  HOME = "HOME",
  PRODUCT_DETAIL = "PRODUCT_DETAIL",
  COCOMATE = "COCOMATE",
  PRIVACY_POLICY = "PRIVACY_POLICY",
  USER_AGREEMENT = "USER_AGREEMENT",
  SHOP = "SHOP",
  GIZTOY_APPLICATION = "GIZTOY_APPLICATION",
}

export const ListQueryKey = {
  "about-us-page": WebsiteContentKey.ABOUT_US,
  "application-page": WebsiteContentKey.APPLICATION,
  "faq-page": WebsiteContentKey.FAQ,
  "home-page": WebsiteContentKey.HOME,
  "product-detail-page": WebsiteContentKey.PRODUCT_DETAIL,
  "cocomate-page": WebsiteContentKey.COCOMATE,
  "privacy-policy-page": WebsiteContentKey.PRIVACY_POLICY,
  "user-agreement-page": WebsiteContentKey.USER_AGREEMENT,
  shop: WebsiteContentKey.SHOP,
  "giztoy-application-page": WebsiteContentKey.GIZTOY_APPLICATION,
};

@Schema({
  discriminatorKey: "key",
  strict: false,
})
export class WebsiteContentDoc {
  @IsNotEmpty()
  @IsEnum(WebsiteContentKey)
  @ApiProperty({
    enum: WebsiteContentKey,
    enumName: "WebsiteContentKey",
  })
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

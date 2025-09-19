import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema({ _id: false })
export class ApplicationQrDoc {
  /**
   * 扫描二维码-图片
   */
  @IsOptional()
  @IsString()
  @Prop()
  download?: string;

  /**
   * 扫描二维码-图片地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  downloadUrl?: string;
}

export const ApplicationQrSchema =
  SchemaFactory.createForClass(ApplicationQrDoc);
export class ApplicationQr extends ApplicationQrDoc {}

@Schema({ _id: false })
export class ApplicationDownloadDoc {
  /**
   * 下载地址-android
   */
  @IsOptional()
  @IsString()
  @Prop()
  androidUrl?: string;

  /**
   * 下载地址-ios
   */
  @IsOptional()
  @IsString()
  @Prop()
  iosUrl?: string;
}

export const ApplicationDownloadSchema = SchemaFactory.createForClass(
  ApplicationDownloadDoc,
);
export class ApplicationDownload extends ApplicationDownloadDoc {}

@Schema({ _id: false })
export class ApplicationMaterialDoc {
  /**
   * app图片素材-图片地址-网页端
   */
  @IsOptional()
  @IsString()
  @Prop()
  appImageWebUrl?: string;

  /**
   * app图片素材-图片地址-移动端
   */
  @IsOptional()
  @IsString()
  @Prop()
  appImageMobileUrl?: string;
}
export const ApplicationMaterialSchema = SchemaFactory.createForClass(
  ApplicationMaterialDoc,
);
export class ApplicationMaterial extends ApplicationMaterialDoc {}

@Schema({ _id: false })
export class ApplicationImageDoc {
  /**
   * 配图-右上图片地址-网页端
   */
  @IsOptional()
  @IsString()
  @Prop()
  progressImageWebUrl?: string;

  /**
   * 配图-右上图片地址-移动端
   */
  @IsOptional()
  @IsString()
  @Prop()
  progressImageMobileUrl?: string;

  /**
   * 配图-左下图片地址-网页端
   */
  @IsOptional()
  @IsString()
  @Prop()
  conversationImageWebUrl?: string;

  /**
   * 配图-左下图片地址-网页端
   */
  @IsOptional()
  @IsString()
  @Prop()
  conversationImageMobileUrl?: string;
}

export const ApplicationImageSchema =
  SchemaFactory.createForClass(ApplicationImageDoc);
export class ApplicationImage extends ApplicationImageDoc {}

@Schema({ strict: false })
export class ApplicationPageDoc extends BaseWebsiteContentDoc {
  /**
   * 扫描二维码
   */
  @IsOptional()
  @Type(() => ApplicationQr)
  @Prop({ type: ApplicationQrSchema })
  qr?: ApplicationQr;

  /**
   * 下载地址
   */
  @IsOptional()
  @Type(() => ApplicationDownload)
  @Prop({ type: ApplicationDownloadSchema })
  download?: ApplicationDownload;

  /**
   * app图片素材
   */
  @IsOptional()
  @Type(() => ApplicationMaterial)
  @Prop({ type: ApplicationMaterialSchema })
  material?: ApplicationMaterial;

  /**
   * 配图
   */
  @IsOptional()
  @Type(() => ApplicationImage)
  @Prop({ type: ApplicationImageSchema })
  image?: ApplicationImage;
}

export const ApplicationPageSchema = helper(
  SchemaFactory.createForClass(ApplicationPageDoc),
);
export class ApplicationPage extends IntersectionType(
  ApplicationPageDoc,
  MongoEntity,
) {}
export type ApplicationPageDocument = ApplicationPage & Document;

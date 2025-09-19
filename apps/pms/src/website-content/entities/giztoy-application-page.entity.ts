import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import {
  ApplicationDownload,
  ApplicationDownloadSchema,
  ApplicationQr,
  ApplicationQrSchema,
} from "./application-page.entity";
import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema({ strict: false })
export class GiztoyApplicationPageDoc extends BaseWebsiteContentDoc {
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

  @IsOptional()
  @IsString()
  @Prop()
  slogan?: string;
}

export const GiztoyApplicationPageSchema = helper(
  SchemaFactory.createForClass(GiztoyApplicationPageDoc),
);
export class GiztoyApplicationPage extends IntersectionType(
  GiztoyApplicationPageDoc,
  MongoEntity,
) {}
export type GiztoyApplicationPageDocument = GiztoyApplicationPage & Document;

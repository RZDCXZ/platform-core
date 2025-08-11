import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from "class-validator";
import { Document } from "mongoose";

import { MediaAssets } from "src/common/media-assets.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum TriggerType {
  CHARACTER_SKIN = "CHARACTER_SKIN",
  CHARACTER_AD = "CHARACTER_AD",
  CHARACTER = "CHARACTER",
  ALBUM = "ALBUM",
  CHAT_TOPIC = "CHAT_TOPIC",
}

export enum TriggerWebsiteType {
  H201 = "H201",
  REDIRECT = "REDIRECT",
}

@Schema({ _id: false })
export class H201TriggerWebsiteDoc {
  /**
   * 角色
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  @Prop()
  character?: MediaAssets;

  /**
   * 签名
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  @Prop()
  signature?: MediaAssets;

  /**
   * 展示音频
   */
  @IsOptional()
  @IsUrl()
  @Prop()
  audioUrl?: string;

  /**
   * 购买链接
   */
  @IsOptional()
  @IsString()
  @Prop()
  buyLink?: string;
}
export const H201TriggerWebsiteSchema = SchemaFactory.createForClass(
  H201TriggerWebsiteDoc,
);
export class H201TriggerWebsite extends H201TriggerWebsiteDoc {}

@Schema({ _id: false })
class TriggerWebsiteSettingsDoc {
  /**
   * 跳转类型
   */
  @IsNotEmpty()
  @IsEnum(TriggerWebsiteType)
  @ApiProperty({
    enum: TriggerWebsiteType,
    enumName: "TriggerWebsiteType",
  })
  @Prop()
  type: TriggerWebsiteType;

  @IsOptional()
  @Type(() => H201TriggerWebsite)
  @Prop({ type: H201TriggerWebsiteSchema })
  h201?: H201TriggerWebsite;

  /**
   * 跳转链接
   */
  @IsOptional()
  @Prop()
  redirectTo?: string;
}
export const TriggerWebsiteSettingsSchema = SchemaFactory.createForClass(
  TriggerWebsiteSettingsDoc,
);
export class TriggerWebsiteSettings extends TriggerWebsiteSettingsDoc {}

export class TriggerPrompts {
  /**
   * 欢迎语提示词
   */
  @IsOptional()
  @IsString()
  hello?: string;
}

@Schema()
export class TriggerDoc {
  /**
   * 唯一key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;

  /**
   * 名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(TriggerType)
  @ApiProperty({
    enum: TriggerType,
    enumName: "TriggerType",
  })
  @Prop()
  type: TriggerType;

  /**
   * 目标角色
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  target: string;

  /**
   * 触发器描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 弹出网页设置
   */
  @IsOptional()
  @Type(() => TriggerWebsiteSettings)
  @Prop({ type: TriggerWebsiteSettingsSchema })
  websiteSettings?: TriggerWebsiteSettings;

  /**
   * 触发器提示词
   */
  @IsOptional()
  @Prop({ type: TriggerPrompts })
  triggerPrompts?: TriggerPrompts;
}

export const TriggerSchema = helper(SchemaFactory.createForClass(TriggerDoc));
export class Trigger extends IntersectionType(TriggerDoc, MongoEntity) {}
export type TriggerDocument = Trigger & Document;

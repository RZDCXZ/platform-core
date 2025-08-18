import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum PortalSettingsKey {
  BASE_INFO = "BASE_INFO",
  MENU = "MENU",
  AD = "AD",
  APP_LIST = "APP_LIST",
  PUSH_CONFIG = "PUSH_CONFIG",
}

export const ListQueryKey = {
  "base-info": PortalSettingsKey.BASE_INFO,
  menu: PortalSettingsKey.MENU,
  ad: PortalSettingsKey.AD,
  "app-list": PortalSettingsKey.APP_LIST,
  "push-config": PortalSettingsKey.PUSH_CONFIG,
};

@Schema({
  discriminatorKey: "key",
  strict: false,
})
export class PortalSettingsDoc {
  @IsNotEmpty()
  @IsEnum(PortalSettingsKey)
  @ApiProperty({
    enum: PortalSettingsKey,
    enumName: "PortalSettingsKey",
  })
  @Prop({ unique: true })
  key!: string;
}

export const PortalSettingsSchema = helper(
  SchemaFactory.createForClass(PortalSettingsDoc),
);
export class PortalSettings extends IntersectionType(
  PortalSettingsDoc,
  MongoEntity,
) {}
export type PortalSettingsDocument = PortalSettings & Document;

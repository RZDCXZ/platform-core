import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  IsArray,
  IsBooleanString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

// 单个 app
@Schema({ _id: false })
export class PortalAppDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  icon!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  notes!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  appId!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  appPermId!: string;

  @IsOptional()
  @IsString()
  @Prop()
  runParams!: string;

  @IsNotEmpty()
  @IsBooleanString()
  @Prop()
  showInList!: boolean;
}

export const PortalAppSchema = SchemaFactory.createForClass(PortalAppDoc);
export class PortalApp extends PortalAppDoc {}

// app 列表
@Schema()
export class PortalAppListDoc {
  @IsNotEmpty()
  @IsArray()
  @Prop({
    type: [PortalAppSchema],
    default: [],
  })
  items!: PortalApp[];
}

export const PortalAppLisSchema = helper(
  SchemaFactory.createForClass(PortalAppListDoc),
);
export class PortalAppList extends IntersectionType(
  PortalAppListDoc,
  MongoEntity,
) {}
export type PortalAppListDocument = PortalAppList & Document;

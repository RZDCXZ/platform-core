import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

// 单个菜单
@Schema({ _id: false })
export class PortalMenuItemDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  url!: string;

  @IsOptional()
  @IsArray()
  @Prop({
    type: () => [PortalMenuItemSchema],
    default: [],
  })
  children?: PortalMenuItem[];
}

export const PortalMenuItemSchema =
  SchemaFactory.createForClass(PortalMenuItemDoc);
export class PortalMenuItem extends PortalMenuItemDoc {}

// 菜单 内容
@Schema()
export class PortalMenuDoc {
  @IsNotEmpty()
  @IsArray()
  @Prop({
    type: [PortalMenuItemSchema],
    default: [],
  })
  items!: PortalMenuItem[];
}

export const PortalMenuSchema = helper(
  SchemaFactory.createForClass(PortalMenuDoc),
);
export class PortalMenu extends IntersectionType(PortalMenuDoc, MongoEntity) {}
export type PortalMenuDocument = PortalMenu & Document;

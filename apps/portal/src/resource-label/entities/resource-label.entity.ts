import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsHexColor, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Partner } from "src/partner";

@Schema()
export class ResourceLabelDoc {
  /**
   * key
   */
  @IsOptional()
  @IsString()
  @Prop()
  key?: string;

  /**
   * 标签名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 标签描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 标签颜色
   */
  @IsOptional()
  @IsHexColor()
  @Prop()
  color?: string;

  /**
   * 资源计数
   */
  @Prop({ default: 0 })
  resourceCount!: number;

  /**
   * 合作伙伴
   */
  @IsNotEmpty()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Partner.name,
    autopopulate: true,
  })
  partner!: Partner;
}

export const ResourceLabelSchema = helper(
  SchemaFactory.createForClass(ResourceLabelDoc),
);
ResourceLabelSchema.index(
  {
    partner: 1,
    key: 1,
  },
  {
    unique: true,
    partialFilterExpression: { key: { $exists: true } },
  },
);
ResourceLabelSchema.plugin(autopopulate);

export class ResourceLabel extends IntersectionType(
  ResourceLabelDoc,
  MongoEntity,
) {}
export type ResourceLabelDocument = ResourceLabel & Document;

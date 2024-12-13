import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Document, SchemaTypes } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { Label } from 'src/label';
import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema()
export class AssetDoc {
  /**
   * 美术资源名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 标签
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Prop({
    type: [{ type: SchemaTypes.ObjectId, ref: Label.name, autopopulate: true }],
  })
  labels?: Label[];

  /**
   * 内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  content?: string;

  /**
   * 文件类型
   */
  @IsOptional()
  @IsString()
  @Prop()
  type?: string;
}

export const AssetSchema = helper(SchemaFactory.createForClass(AssetDoc));
export class Asset extends IntersectionType(AssetDoc, MongoEntity) {}
export type AssetDocument = Asset & Document;

AssetSchema.plugin(autopopulate);

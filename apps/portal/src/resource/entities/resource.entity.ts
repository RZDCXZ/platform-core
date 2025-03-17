import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Document, SchemaTypes } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';
import { Partner } from 'src/partner';
import { ResourceLabel } from 'src/resource-label';

// 将接口改为导出
export interface ResourceVirtuals {
  labels: ResourceLabel[];
}

@Schema({ toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class ResourceDoc {
  /**
   * 资源名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 资源URL
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  url!: string;

  /**
   * 资源类型
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentType?: string;

  /**
   * 标签key列表
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  labelKeys?: string[];

  /**
   * 标签列表
   */
  @IsOptional()
  labels?: ResourceLabel[];

  /**
   * 合作伙伴
   */
  @IsNotEmpty()
  @Prop({ type: SchemaTypes.ObjectId, ref: Partner.name, autopopulate: true })
  partner!: Partner;

  /**
   * key
   */
  @IsOptional()
  @IsString()
  @Prop()
  key?: string;
}

export const ResourceSchema = helper(SchemaFactory.createForClass(ResourceDoc));

// 配置虚拟字段 labels
ResourceSchema.virtual('labels', {
  ref: 'ResourceLabel',
  localField: 'labelKeys',
  foreignField: 'key',
});
ResourceSchema.index(
  { partner: 1, key: 1 },
  {
    unique: true,
    partialFilterExpression: { key: { $exists: true } },
  },
);
ResourceSchema.plugin(autopopulate);

export class Resource extends IntersectionType(ResourceDoc, MongoEntity) {}
export type ResourceDocument = Resource & Document & ResourceVirtuals;

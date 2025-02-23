import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsArray, IsNotEmpty } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

// 广告图片
@Schema()
export class PortalAdDoc {
  @IsNotEmpty()
  @IsArray()
  @Prop({ default: [] })
  images!: string[];
}

export const PortalAdSchema = helper(SchemaFactory.createForClass(PortalAdDoc));
export class PortalAd extends IntersectionType(PortalAdDoc, MongoEntity) {}
export type PortalAdDocument = PortalAd & Document;

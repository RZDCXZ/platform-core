import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';

@Schema()
export class LabelDoc {
  /**
   * 标签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  name: string;

  /**
   * 标签描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 标签key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;
}

export const LabelSchema = helper(SchemaFactory.createForClass(LabelDoc));
export class Label extends IntersectionType(LabelDoc, MongoEntity) {}
export type LabelDocument = Label & Document;

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { helper } from 'src/lib/mongoose-helper';
import { MongoBaseDoc, MongoEntity } from 'src/mongo';

@Schema({ collection: 'push_smstemplates' })
export class SMSTemplateDoc extends MongoBaseDoc {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;

  /**
   * 提供商ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  providerId!: string;

  /**
   * 提供商侧的模板ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  providerTemplateId!: string;

  /**
   * 模板名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 模板描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description!: string;
}

export const SMSTemplateSchema = helper(
  SchemaFactory.createForClass(SMSTemplateDoc),
);

export class SMSTemplate extends IntersectionType(
  SMSTemplateDoc,
  MongoEntity,
) {}
export type SMSTemplateDocument = SMSTemplate & Document;

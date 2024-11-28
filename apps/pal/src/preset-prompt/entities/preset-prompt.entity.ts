import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

@Schema()
@SortFields(['displayOrder'])
export class PresetPromptDoc {
  /**
   * 提示词标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 提示词内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  prompt: string;

  /**
   * 提示词图标
   */
  @IsOptional()
  @IsString()
  @Prop()
  icon?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  displayOrder?: number;
}

export const PresetPromptSchema = helper(
  SchemaFactory.createForClass(PresetPromptDoc),
);
export class PresetPrompt extends IntersectionType(
  PresetPromptDoc,
  MongoEntity,
) {}
export type PresetPromptDocument = PresetPrompt & Document;

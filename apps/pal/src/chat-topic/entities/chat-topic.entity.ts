import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Document } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';
import { TunedLLM } from 'src/tuned-llm';

@Schema()
export class ChatTopicDoc {
  /**
   * 聊天主题头像
   */
  @IsOptional()
  @IsString()
  @Prop()
  avatarUrl?: string;

  /**
   * 聊天主题封面图 URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  coverImageUrl?: string;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  subtitle: string;

  /**
   * 聊天主题简介
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 设置了此聊天主题的虚拟设备数量
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  virtualDeviceCount?: number;

  /**
   * 用于聊天主题模型的提示词
   */
  @IsOptional()
  @IsString()
  @Prop()
  prompt?: string;

  /**
   * 聊天主题的LLM
   */
  @IsOptional()
  @IsMongoId()
  @Prop({ type: String, ref: TunedLLM.name, autopopulate: true })
  tunedLLM?: TunedLLM;
}

export const ChatTopicSchema = helper(
  SchemaFactory.createForClass(ChatTopicDoc),
);
export class ChatTopic extends IntersectionType(ChatTopicDoc, MongoEntity) {}
export type ChatTopicDocument = ChatTopic & Document;

// auto populate
ChatTopicSchema.plugin(autopopulate);

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsHexColor,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes} from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { MediaAssets } from "src/common/media-assets.entity";
import { Label } from "src/label/entities/label.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { TunedLLM } from "src/tuned-llm";

export class ChatTopicMediaAssets {
  /**
   * 头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  avatar?: MediaAssets;

  /**
   * 广告头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  advertiseAvatar?: MediaAssets;

  /**
   * 封面
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets })
  cover?: MediaAssets;
}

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
  @IsOptional()
  @IsString()
  @Prop()
  subtitle?: string;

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
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLM?: TunedLLM;

  /**
   * 聊天主题的LLM(备用)
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLMIdBackup?: TunedLLM;

  /**
   * 媒体资源
   */
  @IsOptional()
  @Prop({ type: ChatTopicMediaAssets })
  mediaAssets?: ChatTopicMediaAssets;

  /**
   * 主题颜色
   */
  @IsOptional()
  @IsHexColor()
  @Prop()
  themeColor?: string;

  /**
   * 触发器总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  triggerCount?: number;

  /**
   * label
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Label.name,
        autopopulate: true,
      },
    ],
  })
  labels?: Label[];
}

export const ChatTopicSchema = helper(
  SchemaFactory.createForClass(ChatTopicDoc),
);
export class ChatTopic extends IntersectionType(ChatTopicDoc, MongoEntity) {}
export type ChatTopicDocument = ChatTopic & Document;

// auto populate
ChatTopicSchema.plugin(autopopulate);

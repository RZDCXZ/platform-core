import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsHexColor,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { ChatTopicMediaAssets } from "./chat-topic-media-assets.entity";
import { ChatTopicPrompts } from "./chat-topic-prompts.entity";

export class ChatTopicBaseDoc {
  /**
   * 聊天主题头像
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "聊天主题头像",
    required: false,
  })
  @Prop()
  avatarUrl?: string;

  /**
   * 聊天主题封面图 URL
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "聊天主题封面图 URL",
    required: false,
  })
  @Prop()
  coverImageUrl?: string;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "标题",
    required: true,
  })
  @Prop()
  title!: string;

  /**
   * 副标题
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "副标题",
    required: false,
  })
  @Prop()
  subtitle?: string;

  /**
   * 聊天主题简介
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "聊天主题简介",
    required: false,
  })
  @Prop()
  description?: string;

  /**
   * 设置了此聊天主题的虚拟设备数量
   */
  @IsOptional()
  @IsNumber()
  @ApiProperty({
    type: Number,
    description: "设置了此聊天主题的虚拟设备数量",
    required: false,
  })
  @Prop()
  virtualDeviceCount?: number;

  /**
   * 用于聊天主题模型的提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "用于聊天主题模型的提示词",
    required: false,
  })
  @Prop()
  prompt?: string;

  /**
   * 媒体资源
   */
  @IsOptional()
  @ApiProperty({
    type: ChatTopicMediaAssets,
    description: "媒体资源",
    required: false,
  })
  @Prop({ type: ChatTopicMediaAssets })
  mediaAssets?: ChatTopicMediaAssets;

  /**
   * 主题颜色
   */
  @IsOptional()
  @IsHexColor()
  @ApiProperty({
    type: String,
    description: "主题颜色",
    required: false,
  })
  @Prop()
  themeColor?: string;

  /**
   * 触发器总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "触发器总数",
    required: false,
    default: 0,
  })
  @Prop({ default: 0 })
  triggerCount?: number;

    /**
     * 声音提示词
     */
    @IsOptional()
    @ApiProperty({
      type: ChatTopicPrompts,
      description: "聊天主题提示词",
      required: false,
    })
    @Prop({ type: ChatTopicPrompts })
    chatTopicPrompts?: ChatTopicPrompts;
}

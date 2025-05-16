import { ChatTopic } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { MediaAssets } from "src/common/media-assets.entity";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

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

@SortFields(["deviceNum", "displayOrder"])
export class PalAppChatTopicDoc {
  /**
   * 聊天主题头像
   */
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  /**
   * 聊天主题封面图 URL
   */
  @IsOptional()
  @IsString()
  coverImageUrl?: string;

  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  title: string;

  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  subtitle?: string;

  /**
   * 聊天主题简介
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * 设置了此聊天主题的虚拟设备数量
   */
  @IsOptional()
  @IsNumber()
  virtualDeviceCount?: number;

  /**
   * 媒体资源
   */
  @IsOptional()
  @ApiProperty({ type: ChatTopicMediaAssets })
  mediaAssets?: ChatTopicMediaAssets;

  /**
   * 主题颜色
   */
  @IsOptional()
  @IsString()
  themeColor?: string;

  /**
   * 触发器总数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  triggerCount?: number;
}

export class PalAppChatTopic extends IntersectionType(
  PalAppChatTopicDoc,
  MongoEntity,
) {
  static transToInstance(chatTopic: ChatTopic) {
    if (!chatTopic) return null;
    const palappChatTopic = new PalAppChatTopic();
    palappChatTopic.avatarUrl = chatTopic.avatarUrl;
    palappChatTopic.coverImageUrl = chatTopic.coverImageUrl;
    palappChatTopic.title = chatTopic.title;
    palappChatTopic.subtitle = chatTopic.subtitle;
    palappChatTopic.description = chatTopic.description;
    palappChatTopic.virtualDeviceCount = chatTopic.virtualDeviceCount;
    palappChatTopic.createAt = chatTopic.createAt;
    palappChatTopic.createBy = chatTopic.createBy;
    palappChatTopic.id = chatTopic.id;
    palappChatTopic.updateAt = chatTopic.updateAt;
    palappChatTopic.updateBy = chatTopic.updateBy;
    palappChatTopic.mediaAssets = chatTopic.mediaAssets;
    palappChatTopic.themeColor = chatTopic.themeColor;
    palappChatTopic.triggerCount = chatTopic.triggerCount;
    return removeUndefinedProperties(palappChatTopic);
  }
}

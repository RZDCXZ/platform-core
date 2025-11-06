import { ChatTopic } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { ChatTopicBaseDoc } from "@repo/shared-module/chat-topic/entities/chat-topic.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

import { MediaAssets } from "src/common/media-assets.entity";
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

export class PalAppChatTopicDoc extends OmitType(ChatTopicBaseDoc, [
  "subtitle",
  "prompt",
  "themeColor",
] as const) {
  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  subtitle?: string;

  /**
   * 主题颜色
   */
  @IsOptional()
  @IsString()
  themeColor?: string;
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
    palappChatTopic.chatTopicPrompts = chatTopic.chatTopicPrompts;
    return removeUndefinedProperties(palappChatTopic);
  }
}

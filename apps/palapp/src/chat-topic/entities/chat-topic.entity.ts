import { ChatTopic } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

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
    return removeUndefinedProperties(palappChatTopic);
  }
}

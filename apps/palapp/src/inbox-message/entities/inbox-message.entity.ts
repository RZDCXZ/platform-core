import { DeliveryRecord } from "@haivivi/push-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { get } from "lodash";

import { MongoBaseDoc, MongoEntity } from "src/mongo";

export enum InboxStatus {
  UNREAD = "UNREAD",
  READ = "READ",
}

export enum InboxActionType {
  URL = "url",
  INTERNAL = "internal",
}

export class InboxMessageDoc extends MongoBaseDoc {
  /**
   * 消息 ID
   */
  @IsNotEmpty()
  @IsString()
  messageId: string;

  /**
   * 用户 ID
   */
  @IsNotEmpty()
  @IsString()
  userId: string;

  /** 语言 */
  @IsNotEmpty()
  @IsString()
  language: string;

  /** 消息标题 */
  @IsNotEmpty()
  @IsString()
  title: string;

  /**
   * 消息读取状态
   */
  @IsNotEmpty()
  @IsEnum(InboxStatus)
  @ApiProperty({
    enum: InboxStatus,
    enumName: "InboxStatus",
  })
  status: InboxStatus;

  /**
   * 发送时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  sendAt: Date;

  /**
   * 阅读时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  readAt?: Date;

  /**
   * 动作类型
   */
  @IsOptional()
  @IsEnum(InboxActionType)
  @ApiProperty({
    enum: InboxActionType,
    enumName: "InboxActionType",
    required: false,
  })
  action?: InboxActionType;

  /**
   * 动作内容：URL地址或内部动作标识
   */
  @IsOptional()
  @IsString()
  actionContent?: string;

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  data?: string;
}

export class InboxMessage extends IntersectionType(
  InboxMessageDoc,
  MongoEntity,
) {
  static transToInstance(data: DeliveryRecord, language: string): InboxMessage {
    if (!data) return null;

    let channelConfig = data.message.channelConfig
      ? data.message.channelConfig[0]
      : {};
    if (language && data.message.channelConfig) {
      const matchedConfig = data.message.channelConfig.find(
        (item) => item.language === language,
      );
      if (matchedConfig) {
        channelConfig = matchedConfig;
      }
    }

    const entity = new InboxMessage();
    entity.id = data.id;
    entity.messageId = data.message.id;
    entity.userId = data.userId;
    entity.language = language;
    entity.title = get(channelConfig, "title", undefined) || data.message.title;
    entity.status =
      data.status === "READ" ? InboxStatus.READ : InboxStatus.UNREAD;
    entity.sendAt = data.sendAt;
    entity.readAt = data.readAt;
    entity.action = get(channelConfig, "action", undefined);
    entity.actionContent = get(channelConfig, "actionContent", undefined);
    entity.data = get(channelConfig, "data", undefined);
    entity.createAt = data.createAt;
    entity.updateAt = data.updateAt;

    return removeUndefinedProperties(entity);
  }
}

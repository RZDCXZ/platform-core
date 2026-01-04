import { DeliveryRecord } from "@haivivi/push-sdk-ts-fetch";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsOptional, IsString } from "class-validator";
import { get } from "lodash";

import { InboxMessage, InboxStatus } from "./inbox-message.entity";

export class InboxMessageContent extends InboxMessage {
  /** 消息文本内容 */
  @IsOptional()
  @IsString()
  content?: string;

  /** 消息 html 内容 */
  @IsOptional()
  @IsString()
  html?: string;

  /** 消息 markdown 内容 */
  @IsOptional()
  @IsString()
  markdown?: string;

  static transToInstance(
    data: DeliveryRecord,
    language: string,
  ): InboxMessageContent {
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

    const entity = new InboxMessageContent();
    entity.id = data.id;
    entity.messageId = data.message.id;
    entity.userId = data.userId;
    entity.language = language;
    entity.title = get(channelConfig, "title", undefined) || data.message.title;
    entity.content = get(channelConfig, "content", undefined);
    entity.html = get(channelConfig, "html", undefined);
    entity.markdown = get(channelConfig, "markdown", undefined);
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

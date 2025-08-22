import { lodash } from "@repo/ts-utils/lodash";

import type {
  AppActionType,
  ChannelType,
  Message,
  MessageStatus,
} from "./types";

// 消息状态选项
export const messageStatusOptions: { text: string; value: MessageStatus }[] = [
  { text: "草稿", value: "DRAFT" },
  { text: "等待中", value: "PENDING" },
  { text: "发送中", value: "SENDING" },
  { text: "已发送", value: "SENT" },
  { text: "失败", value: "FAILED" },
  { text: "已撤销", value: "REVOKED" },
  { text: "已过期", value: "EXPIRED" },
  { text: "已删除", value: "DELETED" },
];

export function toMessageStatusText(status: MessageStatus): string {
  return (
    messageStatusOptions.find((option) => option.value === status)?.text ??
    status
  );
}

// 渠道类型选项
export const channelTypeOptions: { text: string; value: ChannelType }[] = [
  { text: "推送通知", value: "APPPUSH" },
  { text: "应用内消息", value: "INSITE" },
  { text: "短信", value: "SMS" },
  { text: "邮件", value: "EMAIL" },
  { text: "营销短信", value: "MKTSMS" },
  { text: "营销邮件", value: "MKTEMAIL" },
];

export function toChannelTypeText(channelType: ChannelType): string {
  return (
    channelTypeOptions.find((option) => option.value === channelType)?.text ??
    channelType
  );
}

export function getRecipientText(recipient?: string[]): string {
  if (!recipient || recipient.length === 0) {
    return "全体用户";
  }
  return `${recipient.length} 人`;
}

export function getChannelConfigTexts(
  channelConfig?: Message["channelConfig"],
): string[] {
  if (!channelConfig || channelConfig.length === 0) {
    return [];
  }
  return lodash.uniq(
    channelConfig.map((config) => toChannelTypeText(config.channelType)),
  );
}

export const appActionTypeUiList: { value: AppActionType; label: string }[] = [
  { value: "url", label: "应用外链接" },
  { value: "internal", label: "应用内链接" },
] as const;

export const recipientUiList = [{ value: "all", label: "全体用户" }] as const;

export type RecipientValue = (typeof recipientUiList)[number]["value"];

export const toRecipient = (value: string): string[] => {
  switch (value) {
    case "all":
      return [];
    default:
      return [];
  }
};

export const toRecipientValue = (recipient?: string[]): RecipientValue => {
  if (!recipient || recipient.length === 0) {
    return "all";
  }
  return "all";
};

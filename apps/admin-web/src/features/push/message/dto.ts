import type { Message as BaseMessage } from '@haivivi/push-sdk-ts-fetch';

import { MessageChannel } from 'src/features/push/channel';

import { Message, MessagePushActionEnum, MessageStatus } from './types';

export function toMessage(message: BaseMessage): Message {
  return {
    messageStatus: message.messageStatus,
    // project: message.project,
    title: message.title,
    // contents: message.contents,
    tags: message.tags,
    // statusSummary: message.statusSummary,
    scheduledAt: message.scheduledAt,
    expiresAt: message.expiresAt,
    recipient: message.recipient,
    id: message.id,
    createAt: message.createAt,
    updateAt: message.updateAt,
    createBy: message.createBy,
    updateBy: message.updateBy,
    deleteAt: message.deleteAt,
    deleteBy: message.deleteBy,
  };
}
export const messageStatusUiList = [
  { value: 'DRAFT', text: '草稿' },
  { value: 'PENDING', text: '待发送' },
  { value: 'SENDING', text: '发送中' },
  { value: 'SENT', text: '已发送' },
  { value: 'FAILED', text: '发送失败' },
  { value: 'REVOKED', text: '已撤回' },
  { value: 'EXPIRED', text: '已过期' },
  { value: 'DELETED', text: '已删除' },
];
export const toMessageStatusText = (status: MessageStatus) =>
  messageStatusUiList.find((item) => item.value === status)?.text;

export const messageChannelFields: { channel: MessageChannel; field: string }[] = [
  { channel: 'APP_PUSH', field: 'appPush' },
  { channel: 'EMAIL', field: 'email' },
  { channel: 'INBOX', field: 'inbox' },
  { channel: 'SMS', field: 'sms' },
];

export const messageChannelUiList: { label: string; key: MessageChannel }[] = [
  { label: '推送通知', key: 'APP_PUSH' },
  { label: '电子邮件', key: 'EMAIL' },
  { label: '短信', key: 'SMS' },
  { label: '应用内消息', key: 'INBOX' },
];

export const toMessageChannelFields = (channel: MessageChannel) =>
  messageChannelFields.find((item) => item.channel === channel)?.field;

export const toMessageChannel = (field: string) => messageChannelFields.find((item) => item.field === field)?.channel;

export const appPushActionUiList: { value: MessagePushActionEnum; text: string }[] = [
  { value: 'URL', text: 'URL' },
  { value: 'INTERNAL_ACTION', text: '内部动作' },
];

export const isPinnedUiList: { value: boolean; text: string }[] = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];

export const toAppPushActionText = (action: MessagePushActionEnum | undefined) =>
  appPushActionUiList.find((item) => item.value === action)?.text;

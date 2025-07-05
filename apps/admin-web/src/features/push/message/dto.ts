import type { Message as BaseMessage } from '@haivivi/push-sdk-ts-fetch';

import { Message, MessagePushActionEnum, MessageStatus } from './types';

export function toMessage(message: BaseMessage): Message {
  return {
    messageStatus: message.messageStatus,
    project: message.project,
    title: message.title,
    tags: message.tags,
    recipient: message.recipient,
    channelConfig: message.channelConfig,
    statusSummary: message.statusSummary,
    scheduledAt: message.scheduledAt,
    expiresAt: message.expiresAt,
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
export const emailTypeUiList = [
  { value: 'NODEMAILER', text: 'NODEMAILER' },
  { value: 'POSTMARK', text: 'POSTMARK' },
];
export const toMessageStatusText = (status: MessageStatus) =>
  messageStatusUiList.find((item) => item.value === status)?.text;

export const messageChannelFields: { channel: string; field: string }[] = [
  { channel: 'MKTSMS', field: 'MKTSMS' },
  { channel: 'EMAIL', field: 'EMAIL' },
  { channel: 'MKTEMAIL', field: 'MKTEMAIL' },
  { channel: 'SMS', field: 'SMS' },
];

export const messageChannelUiList: { label: string; key: string }[] = [
  { label: '短信', key: 'SMS' },
  { label: '营销短信', key: 'MKTSMS' },
  { label: '电子邮件', key: 'EMAIL' },
  { label: '营销邮件', key: 'MKTEMAIL' },
  { label: '推送通知', key: 'APPPUSH' },
  { label: '应用内消息', key: 'INSITE' },
];

export const toMessageChannelFields = (channel: string) =>
  messageChannelFields.find((item) => item.channel === channel)?.field;

export const toMessageChannelLable = (channel: string) =>
  messageChannelUiList.find((item) => item.key === channel)?.label;

export const toMessageChannel = (field: string) => messageChannelFields.find((item) => item.field === field)?.channel;

export const appPushActionUiList: { value: MessagePushActionEnum; text: string }[] = [
  { value: 'url', text: 'url' },
  { value: 'internal', text: 'internal action' },
];

export const isPinnedUiList: { value: boolean; text: string }[] = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];

export const toAppPushActionText = (action: MessagePushActionEnum | undefined) =>
  appPushActionUiList.find((item) => item.value === action)?.text;

export const channelTypeUiList = [
  { text: '短信', value: 'SMS' },
  { text: '营销短信', value: 'MKTSMS' },
  { text: '电子邮件', value: 'EMAIL' },
  { text: '营销邮件', value: 'MKTEMAIL' },
  { text: '推送通知', value: 'APPPUSH' },
  { text: '应用内消息', value: 'INSITE' },
];

export const toChannelTypeText = (types: string[]) => {
  if (!Array.isArray(types)) return '--';

  const labels = types.map((type) => {
    const found = channelTypeUiList.find((item) => item.value === type);
    return found ? found.text : '--';
  });

  return labels.join(', ') || '--';
};

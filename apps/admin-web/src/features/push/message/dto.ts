import type { Message as BaseMessage } from '@haivivi/push-sdk-ts-fetch';

import { Message, MessageStatus } from './types';

export function toMessage(message: BaseMessage): Message {
  return {
    status: message.status,
    projectId: message.projectId,
    title: message.title,
    contents: message.contents,
    tags: message.tags,
    statusSummary: message.statusSummary,
    scheduledAt: message.scheduledAt,
    expiresAt: message.expiresAt,
    recipients: message.recipients,
    extras: message.extras,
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
  { value: 'RECALLED', text: '已撤回' },
  { value: 'EXPIRED', text: '已过期' },
];
export const toMessageStatusText = (status: MessageStatus) =>
  messageStatusUiList.find((item) => item.value === status)?.text;

import type { Channel as BaseChannel } from '@haivivi/push-sdk-ts-fetch';

import type { Channel, ChannelStatus, MessageChannel } from './types';

export function toChannel(channel: BaseChannel): Channel {
  return {
    type: channel.type,
    status: channel.status,
    // project: channel.project,
    name: channel.name,
    // providers: channel.providers.map((provider) => ({
    //   ...provider,
    //   projectId: channel.project.id,
    // })),
    statusMessage: channel.statusMessage,
    id: channel.id,
    createAt: channel.createAt,
    updateAt: channel.updateAt,
    createBy: channel.createBy,
    updateBy: channel.updateBy,
    deleteAt: channel.deleteAt,
    deleteBy: channel.deleteBy,
  };
}

export const channelStatusUiList = [
  { value: 'ACTIVE', text: '启用' },
  { value: 'INACTIVE', text: '禁用' },
];
export const toChannelStatusText = (status: ChannelStatus) =>
  channelStatusUiList.find((item) => item.value === status)?.text;
export const channelTypeUiList = [
  { value: 'SMS', text: '短信' },
  { value: 'MKTSMS', text: '营销短信' },
  { value: 'EMAIL', text: '电子邮件' },
  { value: 'MKTEMAIL', text: '营销邮件' },
];
export const toChannelTypeText = (type: MessageChannel) => channelTypeUiList.find((item) => item.value === type)?.text;

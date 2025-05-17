import type { Provider as BaseProvider } from '@haivivi/push-sdk-ts-fetch';

import type { Provider, ProviderStatus, ProviderType, QuotaReset } from './types';

export function toProvider(provider: BaseProvider): Provider {
  return {
    type: provider.type,
    status: provider.status,
    project: provider.project,
    name: provider.name,
    code: provider.code,
    auth: provider.auth,
    channelConfig: provider.channelConfig,
    extras: provider.extras,
    contact: provider.contact,
    quotas: provider.quotas,
    id: provider.id,
    createAt: provider.createAt,
    updateAt: provider.updateAt,
    createBy: provider.createBy,
    updateBy: provider.updateBy,
    deleteAt: provider.deleteAt,
    deleteBy: provider.deleteBy,
  };
}
export const providerStatusUiList = [
  { value: 'ACTIVE', text: '启用' },
  { value: 'INACTIVE', text: '禁用' },
  { value: 'ERROR', text: 'ERROR' },
];
export const toProviderStatusText = (status: ProviderStatus) =>
  providerStatusUiList.find((item) => item.value === status)?.text;
export const providerTypeUiList: { value: ProviderType; text: string }[] = [
  { value: 'JIGUANG', text: '极光' },
  { value: 'UMENG', text: '友盟' },
  { value: 'HUOSHAN', text: '火山云' },
  { value: 'ALI_YUN', text: '阿里云' },
  { value: 'NODE_MAILER', text: 'NODE_MAILER' },
  { value: 'POSTMARK', text: 'POSTMARK' },
];
export const toProviderTypeText = (type: ProviderType) => providerTypeUiList.find((item) => item.value === type)?.text;

export const booleanUiList = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];
export const toBooleanText = (type: boolean) => booleanUiList.find((item) => item.value === type)?.text;
export const resetUiList = [
  { value: 'DAILY', text: '每日' },
  { value: 'MONTHLY', text: '每月' },
  { value: 'NEVER', text: '从不' },
];
export const toResetText = (type: QuotaReset) => resetUiList.find((item) => item.value === type)?.text;

export const channelUiList = [
  { text: '推送通知', value: 'appPush' },
  { text: '短信', value: 'sms' },
  { text: '电子邮件', value: 'email' },
  { text: '应用内消息', value: 'inbox' },
];

export const toChannelText = (type: string) => channelUiList.find((item) => item.value === type)?.text;

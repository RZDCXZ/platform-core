import type { Provider as BaseProvider } from '@haivivi/push-sdk-ts-fetch';

import type { Provider, ProviderStatus, ProviderType, ResetPeriod } from './types';

export function toProvider(provider: BaseProvider): Provider {
  return {
    type: provider.type,
    status: provider.status,
    project: provider.project,
    name: provider.name,
    code: provider.code,
    channelConfig: provider.channelConfig,
    extras: provider.extras,
    contact: provider.contact,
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
  { value: 'ENABLED', text: '启用' },
  { value: 'DISABLED', text: '禁用' },
  { value: 'ERROR', text: 'ERROR' },
];
export const toProviderStatusText = (status: ProviderStatus) =>
  providerStatusUiList.find((item) => item.value === status)?.text;
export const providerTypeUiList: { value: ProviderType; text: string }[] = [
  { value: 'HUOSHANYUN', text: '火山云' },
  { value: 'ALIYUN', text: '阿里云' },
  { value: 'NODEMAILER', text: 'NODEMAILER' },
  { value: 'POSTMARK', text: 'POSTMARK' },
  { value: 'JIGUANG', text: '极光' },
];
export const toProviderTypeText = (type: ProviderType) => providerTypeUiList.find((item) => item.value === type)?.text;

export const booleanUiList = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];
export const toBooleanText = (type: boolean) => booleanUiList.find((item) => item.value === type)?.text;
export const resetUiList = [
  { value: 'DAY', text: '每日' },
  { value: 'MONTH', text: '每月' },
  { value: 'NEVER', text: '从不' },
];
export const toResetText = (type: ResetPeriod) => resetUiList.find((item) => item.value === type)?.text;
export const encryptionMethodUiList = [
  { value: 'AES256', text: 'AES256' },
  { value: 'RSA2048', text: 'RSA2048' },
];

export const channelTypeUiList = [
  { text: '短信', value: 'SMS' },
  { text: '营销短信', value: 'MKTSMS' },
  { text: '电子邮件', value: 'EMAIL' },
  { text: '营销邮件', value: 'MKTEMAIL' },
  { text: '推送通知', value: 'APPPUSH' },
];

export const toChannelTypeText = (types: string[]) => {
  if (!Array.isArray(types)) return '--';

  const labels = types.map((type) => {
    const found = channelTypeUiList.find((item) => item.value === type);
    return found ? found.text : '--';
  });

  return labels.join(', ') || '--';
};

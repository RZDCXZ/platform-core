import type { SMSTemplate as BaseSMSTemplate } from '@haivivi/push-sdk-ts-fetch';

import type { SMSTemplate, SMSTemplateType } from './types';

export function toSMSTemplate(smsTemplate: BaseSMSTemplate): SMSTemplate {
  return {
    type: smsTemplate.type,
    project: smsTemplate.project,
    provider: smsTemplate.provider,
    providerTemplateId: smsTemplate.providerTemplateId,
    smsSignature: smsTemplate.smsSignature,
    name: smsTemplate.name,
    description: smsTemplate.description,
    id: smsTemplate.id,
    createAt: smsTemplate.createAt,
    updateAt: smsTemplate.updateAt,
    createBy: smsTemplate.createBy,
    updateBy: smsTemplate.updateBy,
    deleteAt: smsTemplate.deleteAt,
    deleteBy: smsTemplate.deleteBy,
  };
}
export const smsTemplateTypeUiList = [
  { value: 'VERIFICATION', text: '验证码短信' },
  { value: 'NOTIFICATION', text: '通知短信' },
  { value: 'MARKETING', text: '营销短信' },
];
export const toSMSTemplateTypeText = (type: SMSTemplateType) =>
  smsTemplateTypeUiList.find((item) => item.value === type)?.text;

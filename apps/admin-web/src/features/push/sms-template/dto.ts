import type { SMSTemplate as BaseSMSTemplate } from '@haivivi/push-sdk-ts-fetch';

import type { SMSTemplate, SMSTemplateType } from './types';

export function toSMSTemplate(smsTemplate: BaseSMSTemplate): SMSTemplate {
  return {
    // type: smsTemplate.type,
    project: smsTemplate.project,
    // providerId: smsTemplate.providerId,
    providerTemplateId: smsTemplate.providerTemplateId,
    name: smsTemplate.name,
    description: smsTemplate.description,
    id: smsTemplate.id,
    // content: smsTemplate.content,
    createAt: smsTemplate.createAt,
    updateAt: smsTemplate.updateAt,
    createBy: smsTemplate.createBy,
    updateBy: smsTemplate.updateBy,
    deleteAt: smsTemplate.deleteAt,
    deleteBy: smsTemplate.deleteBy,
  };
}
export const smsTemplateTypeUiList = [
  { value: 'CAPTCHA', text: '验证码' },
  { value: 'NOTICE', text: '通知' },
  { value: 'MARKETING', text: '营销' },
];
export const toSMSTemplateTypeText = (type: SMSTemplateType) =>
  smsTemplateTypeUiList.find((item) => item.value === type)?.text;

import type { SMSSignature as BaseSMSSignature } from '@haivivi/push-sdk-ts-fetch';

import type { SMSSignature } from './types';

export function toSMSSignature(smsSignature: BaseSMSSignature): SMSSignature {
  return {
    project: smsSignature.project,
    provider: smsSignature.provider,
    name: smsSignature.name,
    signatureId: smsSignature.signatureId,
    description: smsSignature.description,
    id: smsSignature.id,
    createAt: smsSignature.createAt,
    updateAt: smsSignature.updateAt,
    createBy: smsSignature.createBy,
    updateBy: smsSignature.updateBy,
    deleteAt: smsSignature.deleteAt,
    deleteBy: smsSignature.deleteBy,
  };
}

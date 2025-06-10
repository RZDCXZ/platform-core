import type { Recipient as BaseRecipient } from '@haivivi/push-sdk-ts-fetch';

import type { Recipient } from './types';

export function toRecipient(recipient: BaseRecipient): Recipient {
  return {
    userId: recipient.userId,
    project: recipient.project,
    email: recipient.email,
    phone: recipient.phone,
    // language: recipient.language,
    // tags: recipient.tags,
    // preferences: recipient.preferences,
    id: recipient.id,
    createAt: recipient.createAt,
    updateAt: recipient.updateAt,
    createBy: recipient.createBy,
    updateBy: recipient.updateBy,
    deleteAt: recipient.deleteAt,
    deleteBy: recipient.deleteBy,
  };
}

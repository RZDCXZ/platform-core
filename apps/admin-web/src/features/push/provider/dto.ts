import type { Provider as BaseProvider } from '@haivivi/push-sdk-ts-fetch';

import type { Provider } from './types';

export function toProvider(provider: BaseProvider): Provider {
  return {
    type: provider.type,
    status: provider.status,
    projectId: provider.projectId,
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

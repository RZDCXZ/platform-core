import type { AccessPolicy as BaseAccessPolicy } from '@haivivi/pal-sdk-ts-fetch';

import type { AccessPolicy } from './types';

enum ScopeLevel {
  NAMESPACE = 'NAMESPACE',
  USER = 'USER',
  VIRTUAL_DEVICE = 'VIRTUAL_DEVICE',
  DEVICE_SERIES = 'DEVICE_SERIES',
  DEVICE = 'DEVICE',
  CHARACTER = 'CHARACTER',
}
const ScopeLevelText = {
  [ScopeLevel.NAMESPACE]: '域名',
  [ScopeLevel.USER]: '用户',
  [ScopeLevel.VIRTUAL_DEVICE]: '虚拟设备',
  [ScopeLevel.DEVICE]: '设备',
  [ScopeLevel.DEVICE_SERIES]: '设备系列',
  [ScopeLevel.CHARACTER]: '角色',
};

export const toScopeLevelText = (scopeLevel: ScopeLevel) =>
  ScopeLevelText[scopeLevel];

export function toAccessPolicy(policy: BaseAccessPolicy): AccessPolicy {
  return {
    scopeLevel: policy.scopeLevel,
    resourceType: policy.resourceType,
    displayName: policy.displayName,
    title: policy.title,
    scope: policy.scope,
    resource: policy.resource,
    displayOrder: policy.displayOrder,
    filters: policy.filters,
    discription: policy.discription,
    thumbnail: policy.thumbnail,
    id: policy.id,
    createAt: policy.createAt,
    updateAt: policy.updateAt,
    createBy: policy.createBy,
    updateBy: policy.updateBy,
  };
}

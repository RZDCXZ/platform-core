import type { ResourcePolicy as BaseResourcePolicy } from '@haivivi/portal-sdk-ts-fetch';

import type { ResourcePolicy, ResourcePolicyResourceType, ResourcePolicyScopeLevel } from './types';

export function toResourcePolicy(resourcePolicy: BaseResourcePolicy): ResourcePolicy {
  return {
    scopeLevel: resourcePolicy.scopeLevel,
    resourceType: resourcePolicy.resourceType,
    displayName: resourcePolicy.displayName,
    title: resourcePolicy.title,
    scope: resourcePolicy.scope,
    resource: resourcePolicy.resource,
    displayOrder: resourcePolicy.displayOrder,
    filters: resourcePolicy.filters,
    description: resourcePolicy.description,
    thumbnail: resourcePolicy.thumbnail,
    id: resourcePolicy.id,
    createAt: resourcePolicy.createAt,
    updateAt: resourcePolicy.updateAt,
    createBy: resourcePolicy.createBy,
    updateBy: resourcePolicy.updateBy,
  };
}

export const resourcePolicyScopeLevelUiList = [{ value: 'PARTNER', text: '合作伙伴' }];

export const toResourcePolicyScopeLevelText = (scopeLevel: ResourcePolicyScopeLevel) =>
  resourcePolicyScopeLevelUiList.find((item) => item.value === scopeLevel)?.text;

export const resourcePolicyResourceTypeUiList = [
  { value: 'DEVICE_SERIES', text: '设备系列' },
  { value: 'PRODUCT', text: '产品' },
  { value: 'RESELLER', text: '经销商' },
  { value: 'CHARACTER', text: '角色' },
  { value: 'DEVICE_SELLER', text: '销售渠道' },
  { value: 'DEVICE_MFR', text: '制造商' },
];

export const toResourcePolicyResourceTypeText = (resourceType: ResourcePolicyResourceType) =>
  resourcePolicyResourceTypeUiList.find((item) => item.value === resourceType)?.text;

export const toResourcePolicyScopeUrl = (scopeLevel: ResourcePolicyScopeLevel, id: string) => {
  if (scopeLevel === 'PARTNER') {
    return `/portal/partners/${id}/info`;
  }

  return null;
};

export const toResourcePolicyResourceUrl = (resourceType: ResourcePolicyResourceType, id: string) => {
  if (resourceType === 'DEVICE_SERIES') {
    return `/product-mgt/settings/series/info/${id}`;
  }

  if (resourceType === 'CHARACTER') {
    return `/pal/setting/characters/characters/${id}/info`;
  }

  if (resourceType === 'PRODUCT') {
    return `/product-mgt/products/info/${id}`;
  }
  if (resourceType === 'RESELLER') {
    return `/product-mgt/settings/reseller/${id}/info`;
  }

  if (resourceType === 'DEVICE_SELLER') {
    return `/product-mgt/settings/sellers/info/${id}`;
  }

  if (resourceType === 'DEVICE_MFR') {
    return `/product-mgt/settings/manufacturers/info/${id}`;
  }

  return null;
};

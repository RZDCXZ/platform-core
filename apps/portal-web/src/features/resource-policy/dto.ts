import type { ResourcePolicy as BaseResourcePolicy } from "@haivivi/portal-sdk-ts-fetch";
// eslint-disable-next-line import/order
import type { ResourcePolicy } from "./types";

enum ResourcePolicyScopeLevel {
  PARTNER = "PARTNER",
}

const ResourcePolicyScopeLevelText = {
  [ResourcePolicyScopeLevel.PARTNER]: "合作伙伴",
};

enum ResourcePolicyResourceType {
  DEVICE_SERIES = "DEVICE_SERIES",
  PRODUCT = "PRODUCT",
  RESELLER = "RESELLER",
  CHARACTER = "CHARACTER",
  DEVICE_SELLER = "DEVICE_SELLER",
  DEVICE_MFR = "DEVICE_MFR",
}

const ResourcePolicyResourceTypeText = {
  [ResourcePolicyResourceType.DEVICE_SERIES]: "设备系列",
  [ResourcePolicyResourceType.PRODUCT]: "产品",
  [ResourcePolicyResourceType.RESELLER]: "经销商",
  [ResourcePolicyResourceType.CHARACTER]: "角色",
  [ResourcePolicyResourceType.DEVICE_SELLER]: "销售渠道",
  [ResourcePolicyResourceType.DEVICE_MFR]: "制造商",
};

export const toResourcePolicyResourceTypeText = (
  resourceType: ResourcePolicyResourceType,
) => ResourcePolicyResourceTypeText[resourceType];

export const toResourcePolicyScopeLevelText = (
  scopeLevel: ResourcePolicyScopeLevel,
) => ResourcePolicyScopeLevelText[scopeLevel];

export function toResourcePolicy(
  resourcePolicy: BaseResourcePolicy,
): ResourcePolicy {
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

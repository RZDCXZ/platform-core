import type { ResourcePolicy as BaseResourcePolicy } from "@haivivi/portal-sdk-ts-fetch";

// eslint-disable-next-line import/order
import {
  PolicyResourceTypeEnum,
  type ResourcePolicy,
  type ResourcePolicyResourceType,
} from "./types";

enum ResourcePolicyScopeLevel {
  PARTNER = "PARTNER",
}

const ResourcePolicyScopeLevelText = {
  [ResourcePolicyScopeLevel.PARTNER]: "合作伙伴",
};

const ResourcePolicyResourceTypeText = {
  [PolicyResourceTypeEnum.DEVICE_SERIES]: "设备系列",
  [PolicyResourceTypeEnum.PRODUCT]: "产品",
  [PolicyResourceTypeEnum.RESELLER]: "经销商",
  [PolicyResourceTypeEnum.CHARACTER]: "角色",
  [PolicyResourceTypeEnum.DEVICE_SELLER]: "销售渠道",
  [PolicyResourceTypeEnum.DEVICE_MFR]: "制造商",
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

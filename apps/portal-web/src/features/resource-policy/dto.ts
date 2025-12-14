import {
  ResourcePolicyPopulateFields,
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
  type ResourcePolicy,
} from "./types";

import type { ResourcePolicy as BaseResourcePolicy } from "@haivivi/portal-sdk-ts-fetch";

const ResourcePolicyScopeLevelText: Record<ResourcePolicyScopeLevel, string> = {
  PARTNER: "合作伙伴",
};

const ResourcePolicyResourceTypeText: Record<
  ResourcePolicyResourceType,
  string
> = {
  DEVICE_SERIES: "设备系列",
  PRODUCT: "产品",
  RESELLER: "经销商",
  CHARACTER: "角色",
  DEVICE_SELLER: "销售渠道",
  DEVICE_MFR: "制造商",
  DEVICE_GEN_RECORD: "生产批次",
};

export const toResourcePolicyResourceTypeText = (
  resourceType: ResourcePolicyResourceType,
) => ResourcePolicyResourceTypeText[resourceType];

export const toResourcePolicyScopeLevelText = (
  scopeLevel: ResourcePolicyScopeLevel,
) => ResourcePolicyScopeLevelText[scopeLevel];

export function toResourcePolicy(
  resourcePolicy: BaseResourcePolicy & Partial<ResourcePolicyPopulateFields>,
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
    character: resourcePolicy.character,
    deviceSeries: resourcePolicy.deviceSeries,
    product: resourcePolicy.product,
    reseller: resourcePolicy.reseller,
    deviceSeller: resourcePolicy.deviceSeller,
    deviceMfr: resourcePolicy.deviceMfr,
    deviceGenRecord: resourcePolicy.deviceGenRecord,
  };
}

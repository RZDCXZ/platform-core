import type { AccessPolicy } from "./types";
import type {
  AccessPolicy as BaseAccessPolicy,
  ScopeLevel,
} from "@haivivi/pal-sdk-ts-fetch";

const ScopeLevelText: Record<ScopeLevel, string> = {
  USER_SCOPE: "域名",
  USER: "用户",
  VIRTUAL_DEVICE: "虚拟设备",
  DEVICE: "设备",
  DEVICE_SERIES_CODE: "设备系列",
  CHARACTER: "角色",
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

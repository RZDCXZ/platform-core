export type ResourcePolicyScopeLevel = "PARTNER";
export type ResourcePolicyResourceType =
  | "DEVICE_SERIES"
  | "PRODUCT"
  | "DEVICE"
  | "CHARACTER";

export enum PolicyScopeLevelEnum {
  PARTNER = "PARTNER",
}
export enum PolicyResourceTypeEnum {
  DEVICE_SERIES = "DEVICE_SERIES",
  PRODUCT = "PRODUCT",
  DEVICE = "DEVICE",
  CHARACTER = "CHARACTER",
}
export interface ListResourcePolicyQuery {
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  displayOrder_gt?: number;
  displayOrder_gte?: number;
  displayOrder_lt?: number;
  displayOrder_lte?: number;
  filters?: string;
  populate?: boolean;
  resource?: string;
  resourceType?: ResourcePolicyResourceType;
  scopes?: string[];
  title_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  limit?: number;
  offset?: number;
  count?: boolean;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
}

export interface ResourcePolicy {
  scopeLevel: ResourcePolicyScopeLevel;
  resourceType: ResourcePolicyResourceType;
  displayName: string;
  title: string;
  scope: string;
  resource: string;
  displayOrder: number;
  filters?: string[];
  description?: string;
  thumbnail?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
export interface CreateResourcePolicyDto {
  scopeLevel: ResourcePolicyScopeLevel;
  resourceType: ResourcePolicyResourceType;
  displayName?: string;
  title?: string;
  scope: string;
  resource: string;
  displayOrder: number;
  description?: string;
  thumbnail?: string;
}

export interface UpdateResourcePolicyDto {
  scopeLevel?: ResourcePolicyScopeLevel;
  resourceType?: ResourcePolicyResourceType;
  scope?: string;
  resource?: string;
  displayOrder?: number;
  description?: string;
  thumbnail?: string;
  displayName?: string;
  title?: string;
}
export interface ResourcePolicyListResult {
  scopeLevel: ResourcePolicyScopeLevel;
  resourceType: ResourcePolicyResourceType;
  character?: Record<string, unknown>;
  deviceSeries?: Record<string, unknown>;
  product?: Record<string, unknown>;
  device?: Record<string, unknown>;
  id?: string;
  createAt?: Date;
  updateAt?: Date;
  displayName: string;
  title: string;
  scope: string;
  resource: string;
  displayOrder: number;
  filters?: string[];
  description?: string;
  thumbnail?: string;
}

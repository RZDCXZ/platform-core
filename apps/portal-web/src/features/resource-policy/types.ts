import type { Character } from "@haivivi/pal-sdk-ts-fetch";
import type {
  DeviceGenRecord,
  DeviceMfr,
  DeviceSeller,
  DeviceSeries,
  Product,
  Reseller,
} from "@haivivi/pms-sdk-ts-fetch";
import type {
  CreateResourcePolicyDto,
  Partner,
  ResourcePolicyListResult,
  UpdateResourcePolicyDto,
} from "@haivivi/portal-sdk-ts-fetch";

type ResourcePolicyResourceType =
  | "DEVICE_SERIES"
  | "PRODUCT"
  | "RESELLER"
  | "CHARACTER"
  | "DEVICE_SELLER"
  | "DEVICE_MFR"
  | "DEVICE_GEN_RECORD";
type ResourcePolicyScopeLevel = "PARTNER";

type ListResourcePolicyQuery = Partial<
  Pick<ResourcePolicy, "resource" | "resourceType">
> & {
  limit?: number;
  offset?: number;
  title_like?: string;
  title?: string;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  id?: string[];
  scopes?: string[];
  displayOrder_gt?: number;
  displayOrder_gte?: number;
  displayOrder_lt?: number;
  displayOrder_lte?: number;
  populate?: boolean;
  scopePopulate?: boolean;
  filters?: string;
  mongoQuery?: string;
};

// 定义通用对象类型，表示从 SDK 返回的类型
type PopulateObject = { [key: string]: unknown };

// 定义 populate 字段的扩展类型
export interface ResourcePolicyPopulateFields {
  character?: Character | PopulateObject;
  deviceSeries?: DeviceSeries | PopulateObject;
  product?: Product | PopulateObject;
  reseller?: Reseller | PopulateObject;
  deviceSeller?: DeviceSeller | PopulateObject;
  deviceMfr?: DeviceMfr | PopulateObject;
  deviceGenRecord?: DeviceGenRecord | PopulateObject;
}

interface ResourcePolicy extends ResourcePolicyPopulateFields {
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
  partner?: Partner;
}

export type {
  CreateResourcePolicyDto,
  ListResourcePolicyQuery,
  ResourcePolicy,
  ResourcePolicyListResult,
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
  UpdateResourcePolicyDto,
};

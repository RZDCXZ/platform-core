import type {
  CreateResourcePolicyDto,
  Partner,
  ResourcePolicyListResult,
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
  UpdateResourcePolicyDto,
} from "@haivivi/portal-sdk-ts-fetch";

type ListResourcePolicyQuery = Partial<
  Pick<ResourcePolicy, "resource" | "resourceType">
> & {
  limit?: number;
  offset?: number;
  title_like?: string;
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
};

interface ResourcePolicy {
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

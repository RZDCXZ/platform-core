import type {
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  UpdateAccessPolicyDto,
} from "@haivivi/pal-sdk-ts-fetch";

type ListAccessPolicyQuery = Partial<
  Pick<AccessPolicy, "resource" | "resourceType">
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
  filters?: string;
  count?: boolean;
};

type ResourceType =
  | "CHARACTER"
  | "VOICE"
  | "CHAT_TOPIC"
  | "CHARACTER_FIGURINE"
  | "PODCAST";

type ScopeLevel =
  | "USER_SCOPE"
  | "USER"
  | "VIRTUAL_DEVICE"
  | "DEVICE_SERIES_CODE"
  | "DEVICE"
  | "CHARACTER";

interface AccessPolicy {
  scopeLevel: ScopeLevel;
  resourceType: ResourceType;
  displayName: string;
  title: string;
  scope: string;
  resource: string;
  displayOrder: number;
  filters?: string[];
  discription?: string;
  thumbnail?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export type {
  AccessPolicy,
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  ListAccessPolicyQuery,
  UpdateAccessPolicyDto,
};

export type { ResourceType, ScopeLevel };

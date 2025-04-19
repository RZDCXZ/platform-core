import type {
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  UpdateAccessPolicyDto,
} from "@haivivi/pal-sdk-ts-fetch";

type ListAccessPolicyQuery = Partial<
  Pick<AccessPolicy, "scopeLevel" | "resource" | "resourceType" | "title">
> & {
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  id?: string[];
  scope?: string[];
  displayOrder_gt?: number;
  enablePopulate?: boolean;
  filters?: string;
};

type ResourceType = "CHARACTER" | "VOICE" | "CHAT_TOPIC";

type ScopeLevel =
  | "NAMESPACE"
  | "USER"
  | "VIRTUAL_DEVICE"
  | "DEVICE_SERIES"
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

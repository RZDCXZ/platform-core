import type { ResourcePolicy } from "./types";
import type { ResourcePolicy as BaseResourcePolicy } from "@haivivi/portal-sdk-ts-fetch";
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

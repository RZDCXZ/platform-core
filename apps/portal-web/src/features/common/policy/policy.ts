import { ShelfStatus } from "@/features/common/shelf";
import type { IResponsePaginated } from "@/types/actions";

/**
 * 通用的资源策略工具函数
 * @param params - 参数
 * @returns 结果
 */
export async function listResourcesWithPolicy<
  T extends { id: string },
  P extends { resource: string; id?: string },
>(params: {
  /** 获取资源列表 */
  listResources: () => Promise<IResponsePaginated<T>>;
  /** 获取策略列表 */
  listPolicies: () => Promise<IResponsePaginated<P>>;
  /** 状态过滤条件 */
  status?: ShelfStatus;
  /** 分页参数 */
  limit?: number;
  /** 分页参数 */
  offset?: number;
  /** 策略字段名 */
  policyField?: string;
}): Promise<IResponsePaginated<T & { [key: string]: P | undefined }>> {
  const {
    listResources,
    listPolicies,
    status,
    limit = 20,
    offset = 0,
    policyField = "resourcePolicy",
  } = params;

  // 并发拉取资源列表 & 策略列表
  const [resourcesRes, policiesRes] = await Promise.all([
    listResources(),
    listPolicies(),
  ]);

  const resources = resourcesRes.result;
  const policies = policiesRes.result;

  const policyMap = new Map<string, P>(
    policies.map((policy) => [policy.resource, policy]),
  );

  // 带策略字段的资源
  const paginatedResult = resources.map((resource) => ({
    ...resource,
    [policyField]: policyMap.get(resource.id),
  }));

  // 根据状态筛选
  const filtered = status
    ? paginatedResult.filter((resource) =>
        status === ShelfStatus.LIST
          ? Boolean(resource[policyField])
          : !resource[policyField],
      )
    : paginatedResult;

  // 分页
  const paginated = filtered.slice(offset, offset + limit);

  return {
    result: paginated,
    total: filtered.length,
  };
}

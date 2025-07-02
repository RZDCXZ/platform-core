import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toResourcePolicy } from "./dto";

import type {
  CreateResourcePolicyDto,
  ListResourcePolicyQuery,
  ResourcePolicy,
  ResourcePolicyListResult,
} from "./types";
import type { ResourcePolicy as BaseResourcePolicy } from "@haivivi/portal-sdk-ts-fetch";

/**
 * 列出资源访问策略
 * @param query - 查询条件
 * @returns 资源访问策略列表
 */
export async function listResourcePolicy(
  query: ListResourcePolicyQuery = {},
): Promise<IResponsePaginated<ResourcePolicyListResult>> {
  const { limit = 20, offset = 0, sort, ...rest } = query;
  const res = await portal.listResourcePolicy({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data as BaseResourcePolicy[],
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建资源访问策略
 * @param dto - 资源访问策略属性
 */
export async function createResourcePolicy(
  dto: CreateResourcePolicyDto,
): Promise<ResourcePolicy> {
  const res = await portal.createResourcePolicy({ body: dto });
  return toResourcePolicy(res.data);
}

/**
 * 删除资源访问策略
 * @param id - ID
 */
export async function deleteResourcePolicy(id: string): Promise<void> {
  const res = await portal.deleteResourcePolicy({
    path: {
      id,
    },
  });
  return res.data;
}

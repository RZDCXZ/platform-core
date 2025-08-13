import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toResourcePolicy } from "./dto";
import { Partner } from "../partner";
import { listPartners } from "../partner/service";

import type {
  ResourcePolicy,
  ResourcePolicyListResult,
  CreateResourcePolicyDto,
  ListResourcePolicyQuery,
  UpdateResourcePolicyDto,
} from "./types";

/**
 * 列出资源访问策略
 * @param query - 查询条件
 * @returns 资源访问策略列表
 */
export async function listResourcePolicy(
  query: ListResourcePolicyQuery = {},
): Promise<IResponsePaginated<ResourcePolicyListResult>> {
  const {
    limit = 20,
    offset = 0,
    sort,
    scopePopulate = false,
    ...rest
  } = query;

  // 1. 获取资源策略列表
  const res = await portal.listResourcePolicy({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...rest,
    },
  });

  const _total = res.response.headers.get("x-total-count");

  // 2. 根据 scopePopulate 参数决定是否获取合作伙伴信息
  let partners: Partner[] = [];
  if (scopePopulate) {
    // 提取 scopeLevel 为 PARTNER 的 scope（合作伙伴 ID）
    const partnerIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "PARTNER")
          .map((policy) => policy.scope),
      ),
    );

    // 批量获取合作伙伴信息
    if (partnerIds.length > 0) {
      const partnersRes = await listPartners({
        id: partnerIds,
        limit: partnerIds.length,
      });
      partners = partnersRes.result;
    }
  }

  // 3. 填充 partner 信息到资源策略数据中
  const result = res.data.map((policy) => ({
    ...toResourcePolicy({
      ...policy,
      id: policy.id!,
    }),
    partner: scopePopulate
      ? partners.find((p) => p.id === policy.scope)
      : undefined,
  }));

  return {
    result,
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
 * 更新资源访问策略
 * @param id - ID
 * @param dto - 资源访问策略属性
 */
export async function updateResourcePolicy(
  id: string,
  dto: UpdateResourcePolicyDto,
): Promise<ResourcePolicy> {
  const res = await portal.updateResourcePolicy({
    path: {
      id,
    },
    body: dto,
  });
  return toResourcePolicy(res.data);
}

/**
 * 获取资源访问策略详情
 * @param id - ID
 * @returns 资源访问策略详情
 */
export async function getResourcePolicy(
  id: string,
): Promise<ResourcePolicy | undefined> {
  const res = await portal.getResourcePolicy({
    path: {
      id,
    },
  });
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

/**
 * 同步资源访问策略
 * @param id - 资源访问策略ID
 */
export async function syncResourcePolicy(id: string): Promise<void> {
  const res = await portal.syncResourcePolicy({
    path: { resourcePolicyId: id },
  });
  return res.data;
}

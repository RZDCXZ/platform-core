import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toAccessPolicy } from "./dto";

import type {
  AccessPolicy,
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  ListAccessPolicyQuery,
  UpdateAccessPolicyDto,
} from "./types";

/**
 * 列出访问策略
 * @param query - 查询条件
 * @returns 访问策略列表
 */
export async function listAccessPolicies(
  query: ListAccessPolicyQuery = {},
): Promise<IResponsePaginated<AccessPolicyListResult>> {
  const { limit = 20, offset = 0, sort, count = true, ...rest } = query;
  const res = await pal.listAccessPolicy({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data,
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建访问策略
 * @param dto - 访问策略属性
 */
export async function createAccessPolicy(
  dto: CreateAccessPolicyDto,
): Promise<AccessPolicy> {
  const res = await pal.createAccessPolicy({ body: dto });
  return toAccessPolicy(res.data);
}

/**
 * 更新访问策略
 * @param id - ID
 * @param dto - 访问策略属性
 */
export async function updateAccessPolicy(
  id: string,
  dto: UpdateAccessPolicyDto,
): Promise<AccessPolicy> {
  const res = await pal.updateAccessPolicy({
    path: {
      accessPolicyId: id,
    },
    body: dto,
  });
  return toAccessPolicy(res.data);
}

/**
 * 获取访问策略详情
 * @param id - ID
 * @returns 访问策略详情
 */
export async function getAccessPolicy(
  id: string,
): Promise<AccessPolicy | undefined> {
  const res = await pal.getAccessPolicy({
    path: {
      accessPolicyId: id,
    },
  });
  return toAccessPolicy(res.data);
}

/**
 * 删除访问策略
 * @param id - ID
 */
export async function deleteAccessPolicy(
  accessPolicyId: string,
): Promise<void> {
  const res = await pal.deleteAccessPolicy({
    path: {
      accessPolicyId,
    },
  });
  return res.data;
}

export async function chatTopicSwitchTunedLlm(id: string): Promise<void> {
  const res = await pal.chatTopicSwitchTunedLlm({
    path: {
      chatTopicId: id,
    },
  });
  return res.data;
}

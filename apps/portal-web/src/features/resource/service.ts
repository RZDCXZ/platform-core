"use server";

import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toResource } from "./dto";

import type {
  CreateResourceDto,
  ListResourceQuery,
  Resource,
  UpdateResourceDto,
} from "./types";

/**
 * 列出资源
 * @param query - 查询条件
 * @returns 资源列表
 */
export async function listResource(
  query: ListResourceQuery = {},
): Promise<IResponsePaginated<Resource>> {
  const {
    limit = 20,
    offset = 0,
    sort,
    contentTypeStart,
    contentTypeNotStart,
    nameLike,
    ...filter
  } = query;
  const res = await portal.listResource({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      contentType_start: contentTypeStart,
      contentType_not_start: contentTypeNotStart,
      name_like: nameLike,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toResource),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建资源
 * @param dto - 资源属性
 */
export async function createResource(
  dto: CreateResourceDto,
): Promise<Resource> {
  const res = await portal.createResource({
    body: dto,
  });
  return toResource(res.data);
}

/**
 * 删除资源
 * @param id - ID
 */
export async function deleteResource(id: string): Promise<void> {
  const res = await portal.deleteResource({
    path: {
      resourceId: id,
    },
  });
  return res.data;
}

/**
 * 更新资源
 * @param id - ID
 * @param dto - 资源属性
 */
export async function updateResource(
  id: string,
  dto: UpdateResourceDto,
): Promise<Resource | undefined> {
  const res = await portal.updateResource({
    path: {
      resourceId: id,
    },
    body: dto,
  });
  return toResource(res.data);
}

/**
 * 获取资源详情
 * @param id - ID
 * @returns 资源详情
 */
export async function getResource(
  resourceId: string,
): Promise<Resource | undefined> {
  const res = await portal.getResource({
    path: {
      resourceId,
    },
  });
  return toResource(res.data);
}

/**
 * 根据partnerId和key查找资源
 * @param partnerId - 合作伙伴ID
 * @param key - 资源key
 * @returns 资源或null
 */
export async function findResourceByPartnerAndKey(
  partnerId: string,
  key?: string,
): Promise<Resource | null> {
  if (!key) return null;

  const result = await listResource({
    partnerId,
    key: [key],
    limit: 1,
  });

  return result.result[0] || null;
}

/**
 * 合并标签到资源 - 将新标签与现有标签合并
 * @param resourceId - 资源ID
 * @param newLabelIds - 新标签ID列表
 * @param partnerId - 合作伙伴ID
 * @returns 更新后的资源
 */
export async function mergeLabelsToResource(
  resourceId: string,
  newLabelIds: string[],
  partnerId: string,
): Promise<Resource | undefined> {
  // 获取当前资源
  const currentResource = await getResource(resourceId);
  if (!currentResource) return undefined;

  // 获取当前标签ID列表
  const currentLabelIds =
    currentResource.labels?.map((label) => label.id) || [];

  // 合并标签ID（去重）
  const allLabelIds = Array.from(new Set([...currentLabelIds, ...newLabelIds]));

  // 更新资源标签
  return updateResource(resourceId, {
    labelIds: allLabelIds,
    partnerId,
  });
}

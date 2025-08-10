"use server";

import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toResourceLabel } from "./dto";

import type {
  CreateResourceLabelDto,
  ListResourceLabelQuery,
  ResourceLabel,
  UpdateResourceLabelDto,
} from "./types";

/**
 * 创建标签
 * @param dto - 标签属性
 * @returns 标签
 */
export async function createResourceLabel(
  dto: CreateResourceLabelDto,
): Promise<ResourceLabel> {
  const res = await portal.createResourceLabel({
    body: dto,
  });
  return toResourceLabel(res.data);
}

/**
 * 列出标签
 * @param query - 查询条件
 * @returns 标签列表
 */
export async function listResourceLabel(
  query: ListResourceLabelQuery = {},
): Promise<IResponsePaginated<ResourceLabel>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await portal.listResourceLabel({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toResourceLabel),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 获取标签详情
 * @param id - 标签ID
 * @returns 标签
 */
export async function getResourceLabel(id: string): Promise<ResourceLabel> {
  const res = await portal.getResourceLabel({
    path: {
      labelId: id,
    },
  });
  return toResourceLabel(res.data);
}

/**
 * 更新标签
 * @param id - 标签ID
 * @param dto - 更新的标签属性
 * @returns 更新后的标签
 */
export async function updateResourceLabel(
  id: string,
  dto: UpdateResourceLabelDto,
): Promise<ResourceLabel> {
  const res = await portal.updateResourceLabel({
    path: {
      labelId: id,
    },
    body: dto,
  });
  return toResourceLabel(res.data);
}

/**
 * 删除标签
 * @param id - 标签ID
 * @returns void
 */
export async function deleteResourceLabel(id: string): Promise<void> {
  await portal.deleteResourceLabel({
    path: {
      labelId: id,
    },
  });
}

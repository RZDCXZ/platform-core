"use server";

import { pms } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toReseller } from "./dto";

import type {
  CreateResellerDto,
  ListResellerQuery,
  Reseller,
  UpdateResellerDto,
} from "./types";

/**
 * 列出经销商
 * @param query - 查询条件
 * @returns 经销商列表
 */
export async function listReseller(
  query: ListResellerQuery = {},
): Promise<IResponsePaginated<Reseller>> {
  const { limit = 10, offset = 0, sort, id, ...filter } = query;
  const res = await pms.listReseller({
    query: {
      id: id ? [id] : undefined,
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toReseller),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建经销商
 * @param dto - 经销商属性
 */
export async function createReseller(
  dto: CreateResellerDto,
): Promise<Reseller> {
  const res = await pms.createReseller({
    body: dto,
  });
  return toReseller(res.data);
}

/**
 * 删除经销商
 * @param id - ID
 */
export async function deleteReseller(id: string): Promise<void> {
  const res = await pms.deleteReseller({
    path: {
      resellerId: id,
    },
  });
  return res.data;
}

/**
 * 更新经销商
 * @param id - ID
 * @param dto - 经销商属性
 */
export async function updateReseller(
  id: string,
  dto: UpdateResellerDto,
): Promise<Reseller | undefined> {
  const res = await pms.updateReseller({
    path: {
      resellerId: id,
    },
    body: dto,
  });
  return toReseller(res.data);
}

/**
 * 获取经销商详情
 * @param id - ID
 * @returns 经销商详情
 */
export async function getReseller(
  resellerId: string,
): Promise<Reseller | undefined> {
  const res = await pms.getReseller({
    path: {
      resellerId,
    },
  });
  return toReseller(res.data);
}

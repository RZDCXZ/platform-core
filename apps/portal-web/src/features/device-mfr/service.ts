"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDeviceMfr } from "./dto";

import type {
  ListDeviceMfrQuery,
  DeviceMfr,
  CreateDeviceMfrDto,
  UpdateDeviceMfrDto,
} from "./types";

/**
 * 列出制造商
 * @param query - 查询条件
 * @returns 制造商列表
 */
export async function listDeviceMfrs(
  query: ListDeviceMfrQuery = {},
): Promise<IResponsePaginated<DeviceMfr>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pms.listDeviceMfrs({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDeviceMfr),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建制造商
 * @param dto - 制造商属性
 */
export async function createDeviceMfr(
  dto: CreateDeviceMfrDto,
): Promise<DeviceMfr> {
  const res = await pms.createDeviceMfr({
    body: dto,
  });
  return toDeviceMfr(res.data);
}

/**
 * 更新制造商
 * @param id - ID
 * @param dto - 制造商属性
 */
export async function updateDeviceMfr(
  id: string,
  dto: UpdateDeviceMfrDto,
): Promise<DeviceMfr | undefined> {
  const res = await pms.updateDeviceMfr({
    path: {
      searchCriteria: id,
    },
    body: dto,
  });
  return toDeviceMfr(res.data);
}

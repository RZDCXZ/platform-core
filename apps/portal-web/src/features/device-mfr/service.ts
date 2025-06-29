"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDeviceMfr } from "./dto";

import type { ListDeviceMfrQuery, DeviceMfr } from "./types";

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

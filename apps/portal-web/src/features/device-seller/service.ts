"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDeviceSeller } from "./dto";

import type { ListDeviceSellerQuery, DeviceSeller } from "./types";

/**
 * 列出销售渠道
 * @param query - 查询条件
 * @returns 销售渠道列表
 */
export async function listDeviceSellers(
  query: ListDeviceSellerQuery = {},
): Promise<IResponsePaginated<DeviceSeller>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pms.listDeviceSellers({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDeviceSeller),
    total: _total !== null ? Number(_total) : 0,
  };
}

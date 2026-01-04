"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDeviceSeller } from "./dto";

import type {
  ListDeviceSellerQuery,
  DeviceSeller,
  CreateDeviceSellerDto,
  UpdateDeviceSellerDto,
} from "./types";

/**
 * 列出销售渠道
 * @param query - 查询条件
 * @returns 销售渠道列表
 */
export async function listDeviceSellers(
  query: ListDeviceSellerQuery = {},
): Promise<IResponsePaginated<DeviceSeller>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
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

/**
 * 创建销售渠道
 * @param deviceSeller - 销售渠道数据
 * @returns 创建的销售渠道
 */
export async function createDeviceSeller(
  deviceSeller: CreateDeviceSellerDto,
): Promise<DeviceSeller> {
  const res = await pms.createDeviceSeller({
    body: deviceSeller,
  });
  return toDeviceSeller(res.data);
}

/**
 * 更新销售渠道
 * @param id - 销售渠道 ID
 * @param deviceSeller - 更新的销售渠道数据
 * @returns 更新后的销售渠道
 */
export async function updateDeviceSeller(
  id: string,
  deviceSeller: UpdateDeviceSellerDto,
): Promise<DeviceSeller> {
  const res = await pms.updateDeviceSeller({
    path: {
      searchCriteria: id,
    },
    body: deviceSeller,
  });
  return toDeviceSeller(res.data);
}

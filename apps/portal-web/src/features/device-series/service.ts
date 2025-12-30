"use server";

import { pms } from "src/lib/sdk";

import { listResourcesWithPolicy } from "@/features/common/policy";
import { listResourcePolicy } from "@/features/resource-policy";
import type { IResponsePaginated } from "@/types/actions";

import { toDeviceSeries } from "./dto";

import type {
  DeviceSeries,
  ListDeviceSeriesQuery,
  ListDeviceSeriesWithResourcePolicyQuery,
  DeviceSeriesWithResourcePolicy,
  UpdateDeviceSeriesDto,
  CreateDeviceSeriesDto,
} from "./types";

/**
 * 列出 deviceSeries
 * @param query - 查询条件
 * @returns deviceSeries 列表
 */
export async function listDeviceSeries(
  query: ListDeviceSeriesQuery = {},
): Promise<IResponsePaginated<DeviceSeries>> {
  const { limit = 20, offset = 0, sort, count = true, ...filter } = query;
  const res = await pms.listDeviceSeries({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDeviceSeries),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 获取 deviceSeries 详情
 * @param id - ID
 * @returns deviceSeries 详情
 */
export async function getDeviceSeries(
  id: string,
): Promise<DeviceSeries | undefined> {
  const res = await pms.getDeviceSeries({
    path: {
      searchCriteria: id,
    },
  });
  return toDeviceSeries(res.data);
}

export async function listDeviceSeriesWithResourcePolicy(
  query: ListDeviceSeriesWithResourcePolicyQuery,
): Promise<IResponsePaginated<DeviceSeriesWithResourcePolicy>> {
  const { scope, status, limit = 20, offset = 0, ...rest } = query;

  const result = await listResourcesWithPolicy({
    listResources: () => listDeviceSeries({ ...rest, limit: 1000, offset: 0 }),
    listPolicies: () =>
      listResourcePolicy({
        scopes: scope?.map((v) => `PARTNER:${v}`),
        resourceType: "DEVICE_SERIES",
        limit: 1000,
      }),
    status,
    limit,
    offset,
  });

  return result as IResponsePaginated<DeviceSeriesWithResourcePolicy>;
}

/**
 * 更新设备系列
 * @param id - ID
 * @param dto - 设备系列属性
 */
export async function updateDeviceSeries(
  id: string,
  dto: UpdateDeviceSeriesDto,
): Promise<DeviceSeries> {
  const res = await pms.updateDeviceSeries({
    path: {
      searchCriteria: id,
    },
    body: dto,
  });
  return toDeviceSeries(res.data);
}

/**
 * 创建设备系列
 * @param dto - 设备系列属性
 */
export async function createDeviceSeries(
  dto: CreateDeviceSeriesDto,
): Promise<DeviceSeries> {
  const res = await pms.createDeviceSeries({
    body: dto,
  });
  return toDeviceSeries(res.data);
}

/**
 * 删除设备系列
 * @param id - ID
 */
export async function deleteDeviceSeries(id: string): Promise<void> {
  await pms.deleteDeviceSeries({
    path: {
      searchCriteria: id,
    },
  });
}

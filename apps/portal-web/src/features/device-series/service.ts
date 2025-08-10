"use server";

import { pms } from "src/lib/sdk";

import { listResourcesWithPolicy } from "@/features/common/policy";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import type { IResponsePaginated } from "@/types/actions";

import { toDeviceSeries } from "./dto";

import type {
  DeviceSeries,
  ListDeviceSeriesQuery,
  ListDeviceSeriesWithResourcePolicyQuery,
  DeviceSeriesWithResourcePolicy
} from "./types";

/**
 * 列出 deviceSeries
 * @param query - 查询条件
 * @returns deviceSeries 列表
 */
export async function listDeviceSeries(
  query: ListDeviceSeriesQuery = {},
): Promise<IResponsePaginated<DeviceSeries>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pms.listDeviceSeries({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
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
  query: ListDeviceSeriesWithResourcePolicyQuery
): Promise<IResponsePaginated<DeviceSeriesWithResourcePolicy>> {
  const { scope, status, limit = 20, offset = 0, ...rest } = query;

  const result = await listResourcesWithPolicy({
    listResources: () => listDeviceSeries({ ...rest, limit: 1000, offset: 0 }),
    listPolicies: () => listResourcePolicy({
      scopes: scope?.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
      resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
      limit: 1000,
    }),
    status,
    limit,
    offset,
  });

  return result as IResponsePaginated<DeviceSeriesWithResourcePolicy>;
}

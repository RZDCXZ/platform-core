"use server";

import type {
  ListDeviceSeriesQuery,
  ListDeviceSeriesByPolicyQuery,
  DeviceSeries,
} from "@/features/device-series";
import { listDeviceSeries } from "@/features/device-series";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
  type ResourcePolicyListResult,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

// 设备列表
type ResourcePolicyWithDeviceSeries = ResourcePolicyListResult & {
  deviceSeries: DeviceSeries;
};

export const listDeviceSeriesByPartner = makeAction(
  async (query: ListDeviceSeriesQuery) => {
    const res = await listDeviceSeries(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dcps.view],
    },
  },
);
//根据资源访问策略取得设备系列
export const listDeviceSeriesByPolicy = makeAction(
  async (query: ListDeviceSeriesByPolicyQuery) => {
    const { limit = 20, offset = 0, scope, ...searchParams } = query;
    const searchFilters: string[] = [];
    if (searchParams.seriesName) {
      searchFilters.push(`seriesName:${searchParams.seriesName}`);
    }
    if (searchParams.seriesNo) {
      searchFilters.push(`seriesNo:${searchParams.seriesNo}`);
    }
    const policiesRes = await listResourcePolicy({
      scopes: scope.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
      resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
      filters:
        searchFilters.length > 0
          ? JSON.stringify({ $all: searchFilters })
          : undefined,
      populate: true, // 获取关联的设备详情
      limit,
      offset,
      sort: query.sort,
      resource: searchParams.id?.toString(),
    });

    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithDeviceSeries =>
        Boolean(policy.deviceSeries),
      )
      .map((policy) => ({
        ...policy.deviceSeries,
      }));

    return {
      result,
      total: policiesRes.total,
    };
  },
  { permission: { requiredPermissions: [permissions.dcps.view] } },
);

"use server";

import { revalidatePath } from "next/cache";

import {
  listDevice,
  type ListDeviceQuery,
  type DeviceStatus,
} from "@/features/device";
import { listDeviceMfrs } from "@/features/device-mfr";
import { listDeviceSellers } from "@/features/device-seller";
import { listDeviceSeries, type DeviceSeries } from "@/features/device-series";
import { listReseller } from "@/features/reseller";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
  type ResourcePolicyListResult,
} from "@/features/resource-policy";
import {
  getStockDailyTimeline,
  updateDeviceStatus,
  updateDeviceSalesOrderNo,
  outboundDevice,
  inboundDevice,
} from "@/features/stock";
import type {
  StockTimelineQuery,
  StockTxnOutboundType,
} from "@/features/stock";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const getStats = makeAction(
  async (query: StockTimelineQuery) => {
    const res = await getStockDailyTimeline(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);
// 设备列表
type ResourcePolicyWithDeviceSeries = ResourcePolicyListResult & {
  deviceSeries: DeviceSeries;
};
export const listAllDevices = makeAction(
  async (
    query: Pick<
      ListDeviceQuery,
      | "sn"
      | "abnormalStates"
      | "status"
      | "stockState.status"
      | "mfrWeek"
      | "stockState.reseller"
      | "sku"
      | "salesOrderNo"
    >,
  ) => {
    const res = await listDevice({
      ...query,
      limit: 1000,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

export const listAllResellers = makeAction(
  async () => {
    const res = await listReseller({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

export const listAllSellers = makeAction(
  async () => {
    const res = await listDeviceSellers({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

export const listAllSeries = makeAction(
  async (bu: string) => {
    const res = await listDeviceSeries({
      limit: 1000,
      bu,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

//根据资源访问策略取得设备系列
export const listDeviceSeriesByPolicy = makeAction(
  async (partnerIds: string[], resource?: string) => {
    const offset = 0;

    const policiesRes = await listResourcePolicy({
      scopes: partnerIds.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
      resourceType: PolicyResourceTypeEnum.DEVICE_SERIES,
      populate: true,
      limit: 1000,
      offset,
      resource: resource ? resource : undefined,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithDeviceSeries =>
        Boolean(policy.deviceSeries),
      )
      .map((policy) => ({
        ...policy.deviceSeries,
      }));
    return result;
  },
  { permission: { requiredPermissions: [permissions.stock.view] } },
);

export const listAllMfrs = makeAction(
  async () => {
    const res = await listDeviceMfrs({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

export const listStockItem = makeAction(
  async (query: ListDeviceQuery) => {
    const { result, total } = await listDevice(query);
    return {
      result,
      total,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

// 更新设备状态
export const updateDeviceStatusAction = makeAction(
  async (sn: string, status: DeviceStatus) => {
    const res = await updateDeviceStatus(sn, status);
    revalidatePath(routes.apps.stock.items.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

// 设备入库
export const inboundDeviceAction = makeAction(
  async (sn: string) => {
    const res = await inboundDevice(sn);
    revalidatePath(routes.apps.stock.items.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

// 设备出库
export const outboundDeviceAction = makeAction(
  async (
    sn: string,
    outboundType: StockTxnOutboundType,
    resellerId?: string,
  ) => {
    const res = await outboundDevice(sn, outboundType, resellerId);
    revalidatePath(routes.apps.stock.items.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

// 更新设备销售单号
export const updateDeviceSalesOrder = makeAction(
  async (sn: string, salesOrderNo: string) => {
    const res = await updateDeviceSalesOrderNo(sn, salesOrderNo);
    revalidatePath(routes.apps.stock.items.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.stock.view],
    },
  },
);

"use server";

import { revalidatePath } from "next/cache";

import {
  type ListDeviceQuery,
  type DeviceStatus,
  searchDeviceWithGearInfo,
} from "@/features/device";
import { type DeviceMfr } from "@/features/device-mfr";
import {type DeviceSeller } from "@/features/device-seller";
import { type DeviceSeries } from "@/features/device-series";
import { type Reseller } from "@/features/reseller";
import {
  listResourcePolicy,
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

// 根据资源访问策略取得销售渠道
type ResourcePolicyWithDeviceSeller = ResourcePolicyListResult & {
  deviceSeller: DeviceSeller;
}
export const listSellersByPolicy = makeAction(
  async (partnerIds: string[], resource?: string) => {
    const offset = 0;

    const policiesRes = await listResourcePolicy({
      scopes: partnerIds.map((v) => `PARTNER:${v}`),
      resourceType: "DEVICE_SELLER",
      populate: true,
      limit: 1000,
      offset,
      resource: resource ? resource : undefined,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithDeviceSeller =>
        Boolean(policy.deviceSeller),
      )
      .map((policy) => ({
        ...policy.deviceSeller,
      }));
    return result;
  },
  { permission: { requiredPermissions: [permissions.stock.view] } },
);

// 根据资源访问策略取得制造商
type ResourcePolicyWithDeviceMfr = ResourcePolicyListResult & {
  deviceMfr: DeviceMfr;
}
export const listMfrsByPolicy = makeAction(
  async (partnerIds: string[], resource?: string) => {
    const offset = 0;

    const policiesRes = await listResourcePolicy({
      scopes: partnerIds.map((v) => `PARTNER:${v}`),
      resourceType: "DEVICE_MFR",
      populate: true,
      limit: 1000,
      offset,
      resource: resource ? resource : undefined,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithDeviceMfr =>
        Boolean(policy.deviceMfr),
      )
      .map((policy) => ({
        ...policy.deviceMfr,
      }));
    return result;
  },
  { permission: { requiredPermissions: [permissions.stock.view] } },
);

//根据资源访问策略取得经销商
type ResourcePolicyWithReseller = ResourcePolicyListResult & {
  reseller: Reseller;
};
export const listResellersByPolicy = makeAction(
  async (partnerIds: string[], resource?: string) => {
    const offset = 0;

    const policiesRes = await listResourcePolicy({
      scopes: partnerIds.map((v) => `PARTNER:${v}`),
      resourceType: "RESELLER",
      populate: true,
      limit: 1000,
      offset,
      resource: resource ? resource : undefined,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithReseller =>
        Boolean(policy.reseller),
      )
      .map((policy) => ({
        ...policy.reseller,
      }));
    return result;
  },
  { permission: { requiredPermissions: [permissions.stock.view] } },
);

//根据资源访问策略取得设备系列
type ResourcePolicyWithDeviceSeries = ResourcePolicyListResult & {
  deviceSeries: DeviceSeries;
};
export const listDeviceSeriesByPolicy = makeAction(
  async (partnerIds: string[], resource?: string) => {
    const offset = 0;

    const policiesRes = await listResourcePolicy({
      scopes: partnerIds.map((v) => `PARTNER:${v}`),
      resourceType: "DEVICE_SERIES",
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

export const listStockItem = makeAction(
  async (query: ListDeviceQuery) => {
    const { result, total } = await searchDeviceWithGearInfo(query);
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

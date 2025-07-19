"use server";

import { pms } from "src/lib/sdk";

import type { DeviceStatus } from "@/features/device/type";

import { toStockTimeline } from "./dto";

import type {
  StockTimelineQuery,
  StockTimeline,
  StockTxnOutboundType,
} from "./type";

export async function getStockDailyTimeline(
  query: StockTimelineQuery = {},
): Promise<StockTimeline[]> {
  const res = await pms.getStockSnapshotDailyTimeline({
    query: {
      ...query,
    },
  });
  return res.data.map(toStockTimeline);
}

export async function updateDeviceStatus(sn: string, status: DeviceStatus) {
  const res = await pms.updateDeviceStatus({
    path: { deviceIdOrSN: sn },
    body: { status },
  });
  return res.data;
}

export async function outboundDevice(
  sn: string,
  outboundType: StockTxnOutboundType,
  resellerId?: string,
) {
  const res = await pms.outboundDevice({
    path: { deviceIdOrSN: sn },
    body: {
      outboundType,
      resellerId: resellerId || undefined,
    },
  });
  return res.data;
}

export async function inboundDevice(sn: string, notes?: string) {
  const res = await pms.inboundDevice({
    path: { deviceIdOrSN: sn },
    body: {
      notes,
    },
  });
  return res.data;
}

export async function updateDeviceSalesOrderNo(
  sn: string,
  salesOrderNo: string,
) {
  // 将逗号分隔的字符串转换为数组
  const salesOrderNoArray = salesOrderNo
    .split(/[,，]/)
    .map((no) => no.trim())
    .filter(Boolean);

  const res = await pms.updateDeviceSalesOrderNo({
    path: { deviceIdOrSN: sn },
    body: { salesOrderNo: salesOrderNoArray },
  });
  return res.data;
}

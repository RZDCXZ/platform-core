"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import { createColumnHelper } from "@repo/ui/data-table";

import type { Device } from "@/features/device";
import {
  toDeviceAbnormalStateText,
  toDeviceStatusText,
  toDeviceStockStatusText,
} from "@/features/device";

const columnHelper = createColumnHelper<Device>();
export const stockItemColumns = [
  columnHelper.accessor("sn", {
    header: "设备 SN",
  }),
  columnHelper.accessor(
    (row) => row.abnormalStates?.map(toDeviceAbnormalStateText).join(","),
    {
      id: "abnormalStates",
      header: "异常状态",
      cell: ({ row }) => (
        <div className="flex gap-3 flex-wrap">
          {row.original.abnormalStates?.map((item, index) => (
            <Badge
              className="!text-base-content/80"
              key={`abnormalStates-${index + 1}`}
              size="md"
            >
              {toDeviceAbnormalStateText(item)}
            </Badge>
          ))}
        </div>
      ),
    },
  ),
  columnHelper.accessor("sku", {
    header: "SKU",
  }),
  columnHelper.accessor((row) => row.seller?.sellerName, {
    id: "sellerName",
    header: "销售渠道",
  }),
  columnHelper.accessor((row) => row.mfr?.mfrName, {
    id: "mfrName",
    header: "制造商",
  }),
  columnHelper.accessor("mfrWeek", {
    header: "生产批次",
  }),
  columnHelper.accessor((row) => toDeviceStatusText(row.status), {
    id: "saleStatus",
    header: "销售状态",
  }),
  columnHelper.accessor(
    (row) =>
      row.stockState?.status
        ? toDeviceStockStatusText(row.stockState.status)
        : "",
    {
      id: "stockStatus",
      header: "库存状态",
    },
  ),
  columnHelper.accessor((row) => row.stockState?.reseller?.name, {
    id: "reseller",
    header: "经销商",
  }),
  columnHelper.accessor(
    (row) =>
      row.stockState?.updateAt ? ymdhms(row.stockState.updateAt) : "--",
    {
      id: "stockState.updateAt",
      header: "库存状态更新时间",
      enableSorting: true,
    },
  ),
  columnHelper.accessor(
    (row) => (row.statusUpdateAt ? ymdhms(row.statusUpdateAt) : "--"),
    {
      id: "statusUpdateAt",
      header: "销售状态更新时间",
      enableSorting: true,
    },
  ),
  columnHelper.accessor("activateIp", {
    header: "激活 IP",
  }),
  columnHelper.accessor("salesOrderNo", {
    header: "订单号",
  }),
];

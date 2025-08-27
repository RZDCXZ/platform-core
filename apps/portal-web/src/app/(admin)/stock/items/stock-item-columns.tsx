"use client";

import { ymdhms } from "@repo/ts-utils/time";

import { createColumnHelper } from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import type { Device } from "@/features/device";
import {
  toDeviceAbnormalStateText,
  toDeviceStatusText,
  toDeviceStockStatusText,
} from "@/features/device";

import { useStockItem } from "./use-stock-item";

const columnHelper = createColumnHelper<Device>();

export const useStockItemColumns = () => {
  // Access context for future extensibility
  useStockItem();

  return [
    columnHelper.accessor("sn", {
      header: "设备 SN",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor(
      (row) => row.abnormalStates?.map(toDeviceAbnormalStateText).join(","),
      {
        id: "abnormalStates",
        header: "异常状态",
        maxSize: 400,
        cell: ({ row }) => (
          <SmartTagList
            tags={(row.original.abnormalStates || []).map((item, index) => ({
              value: `abnormalStates-${index + 1}`,
              label: toDeviceAbnormalStateText(item) || item,
              color: "#dc2626",
            }))}
            renderType="tag"
            className="w-full"
          />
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
      maxSize: 300,
      meta: {
        ellipsis: true,
      },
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
    columnHelper.accessor((row) => row.salesOrderNo?.join(","), {
      id: "salesOrderNo",
      header: "订单号",
      maxSize: 300,
      meta: {
        ellipsis: true,
      },
    }),
  ];
};

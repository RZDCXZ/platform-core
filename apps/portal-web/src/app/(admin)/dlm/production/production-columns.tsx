import { ymdhms } from "@repo/ts-utils/time";
import { createColumnHelper } from "@tanstack/react-table";

import type { Device } from "@/features/device";
import {
  DeviceGenRecord,
  getDeviceGenRecordStatusText,
} from "@/features/device-gen-record";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { ProductionActions } from "./production-actions";
import { useProduction } from "./use-production";

const columnHelper = createColumnHelper<DeviceGenRecord>();
const exportColumnHelper = createColumnHelper<Device>();

export const useProductionColumns = () => {
  const { skuProductMap } = useProduction();

  const { hasPermission: canDownload } = usePermission({
    requiredPermissions: [permissions.dlm.production.download],
  });

  return [
    columnHelper.accessor((row) => row.mfr.mfrName, {
      id: "mfrName",
      header: "制造商",
    }),
    columnHelper.accessor((row) => row.seller.sellerName, {
      id: "sellerName",
      header: "销售渠道",
    }),
    columnHelper.accessor((row) => row.series.seriesName, {
      id: "seriesName",
      header: "设备系列",
    }),
    columnHelper.accessor((row) => row.mfrWeek, {
      id: "mfrWeek",
      header: "生产批次",
    }),
    columnHelper.accessor((row) => skuProductMap[row.sku]?.name || row.sku, {
      id: "productName",
      header: "产品",
      maxSize: 480,
    }),
    columnHelper.accessor((row) => row.quantity, {
      id: "quantity",
      header: "生产数量",
    }),
    columnHelper.accessor((row) => row?.guaranteeDays ?? "--", {
      id: "guaranteeDays",
      header: "保修天数",
    }),
    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "生成时间",
        enableSorting: true,
      },
    ),
    columnHelper.accessor((row) => getDeviceGenRecordStatusText(row.status), {
      id: "status",
      header: "状态",
    }),
    columnHelper.accessor((row) => row.id, {
      id: "id",
      header: "生成记录ID",
      cell: ({ getValue }) => <span className="font-mono">{getValue()}</span>,
    }),
    ...(canDownload
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: { fixed: "right" },
            cell: ({ row }) => <ProductionActions record={row.original} />,
          }),
        ]
      : []),
  ];
};

export const useProductionExportColumns = () => {
  const { skuProductMap } = useProduction();

  return [
    exportColumnHelper.accessor("eid", {
      header: "EID",
    }),
    exportColumnHelper.accessor("sn", {
      header: "SN",
    }),
    exportColumnHelper.accessor(
      (row) => skuProductMap[row.sku]?.name || row.sku,
      {
        id: "productName",
        header: "产品",
      },
    ),
    exportColumnHelper.accessor((row) => row.series?.seriesName, {
      id: "seriesName",
      header: "设备系列",
    }),
    exportColumnHelper.accessor((row) => row.mfr?.mfrName, {
      id: "mfrName",
      header: "制造商",
    }),
    exportColumnHelper.accessor("mfrWeek", {
      header: "批次",
    }),
  ];
};

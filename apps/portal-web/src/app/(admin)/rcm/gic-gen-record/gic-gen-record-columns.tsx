"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { FileSpreadsheet, Lock, Unlock } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { GicGenRecord } from "@/features/gic-gen-record";
import { permissions } from "@/lib/route";

import { GicGenRecordWithExpandInfo } from "./types";
import { useGicGenRecord } from "./use-gic-gen-record";

const columnHelper = createColumnHelper<GicGenRecordWithExpandInfo>();

export const useGicGenRecordColumns = () => {
  const { mfrOptions, sellerOptions } = useGicGenRecord();

  return [
    columnHelper.accessor("generalCampaign.name", {
      maxSize: 480,
      header: "促销名",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor(
      (row) => {
        const disabledCount = row.disabledCount ?? 0;
        return `${row.quantity}/${disabledCount}`;
      },
      {
        id: "quantity",
        header: "创建数量/禁用数量",
      },
    ),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.accessor("week", {
      header: "生产批次",
    }),
    columnHelper.accessor(
      (row) => {
        const seller = sellerOptions.find((item) => item.value === row.deviceSellerId);
        return seller?.label || "--";
      },
      {
        id: "deviceSellerId",
        header: "销售渠道",
      },
    ),
    columnHelper.accessor(
      (row) => {
        const mfr = mfrOptions.find((item) => item.value === row.deviceMfrId);
        return mfr?.label || "--";
      },
      {
        id: "deviceMfrId",
        header: "制造商",
      },
    ),
    columnHelper.display({
      id: "actions",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<GicGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileSpreadsheet,
            permissions: [permissions.rcm.gicGenRecord.export],
            handler: () => { },
          },
          {
            type: "button",
            label: "批量解禁",
            icon: Unlock,
            permissions: [permissions.rcm.gicGenRecord.edit],
            handler: () => { },
          },
          {
            type: "button",
            label: "批量禁用",
            icon: Lock,
            permissions: [permissions.rcm.gicGenRecord.edit],
            handler: () => { },
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};


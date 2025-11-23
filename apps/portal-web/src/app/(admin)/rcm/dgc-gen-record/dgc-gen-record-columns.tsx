"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { FileSpreadsheet } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { DeviceGiftCard } from "@/features/device-gift-card";
import { DgcGenRecord } from "@/features/dgc-gen-record";
import { permissions } from "@/lib/route";

import { useDgcGenRecord } from "./use-dgc-gen-record";

const columnHelper = createColumnHelper<DgcGenRecord>();
const exportColumnHelper = createColumnHelper<DeviceGiftCard>();

export const useDgcGenRecordColumns = () => {
  const { setExportData, setExportVisible } = useDgcGenRecord();
  const handleDownload = (record: DgcGenRecord) => {
    setExportData({
      id: record.id,
      createAt: record.createAt?.toISOString() || "",
    });
    setExportVisible(true);
  };

  return [
    columnHelper.accessor("campaign.name", {
      maxSize: 480,
      header: "促销名",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor((row) => row.quantity, {
      id: "quantity",
      header: "创建数量",
    }),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.display({
      id: "actions",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<DgcGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileSpreadsheet,
            permissions: [permissions.rcm.dgcGenRecord.export],
            handler: handleDownload,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
export const useDgcGenRecordExportColumns = () => {
  return [
    exportColumnHelper.accessor("code", {
      header: "礼品卡code",
    }),
    exportColumnHelper.accessor("campaign.name", {
      header: "促销名",
    }),
    exportColumnHelper.accessor(
      (row) => row.tags?.join(", ") || "",
      {
        id: "tags",
        header: "标签",
      },
    ),
    exportColumnHelper.accessor(
      (row) => ymdhms(row.expireAt),
      {
        id: "expireAt",
        header: "促销有效期",
      },
    ),
  ];
};

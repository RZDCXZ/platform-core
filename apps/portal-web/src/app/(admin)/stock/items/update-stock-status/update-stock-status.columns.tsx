"use client";

import type { BatchModalColumn } from "@/components/batch-action-modal";

import type { UpdateStockStatusDto } from "./use-update-stock-status";

export const updateStockStatusColumns: BatchModalColumn<UpdateStockStatusDto>[] =
  [
    {
      accessorKey: "sn",
      header: "设备 SN",
    },
    {
      accessorKey: "actionTime",
      header: "操作时间",
    },
    {
      id: "salesStatus",
      header: "状态",
      isStatusColumn: true,
    },
  ];

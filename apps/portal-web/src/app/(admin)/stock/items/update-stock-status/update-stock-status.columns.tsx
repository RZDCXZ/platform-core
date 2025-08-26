"use client";

import type { BatchTableColumn } from "@/components/batch-executor";

import type { UpdateStockStatusDto } from "./use-update-stock-status";

export const updateStockStatusColumns: BatchTableColumn<UpdateStockStatusDto>[] =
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

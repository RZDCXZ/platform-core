"use client";

import type { BatchTableColumn } from "@/components/batch-executor";

import type { UpdateStatusDto } from "./use-update-status";

export const updateStatusColumns: BatchTableColumn<UpdateStatusDto>[] = [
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

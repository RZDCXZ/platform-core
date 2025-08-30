"use client";

import { createColumnHelper } from "@/components/data-table";
import type { Warehouse } from "@/features/partner";
const columnHelper = createColumnHelper<Warehouse>();
export const usePortalWarehouseListColumns = () => {
  return [
    columnHelper.accessor("name", {
      header: "仓库名",
      maxSize: 480,
    }),

    columnHelper.accessor("type", {
      header: "仓库属性",
      size: 120,
      cell: ({ row }) => (row.original.type === "NORMAL" ? "普通仓" : "售后仓"),
    }),
  ];
};

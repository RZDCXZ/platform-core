"use client";

import type { ColumnDef } from "@/components/data-table";
import type { Warehouse } from "@/features/partner";

export const portalWarehouseListColumns: ColumnDef<Warehouse>[] = [
  {
    accessorKey: "name",
    header: "仓库名",
    cell: ({ row }) => <div>{row.original.name}</div>,
  },
  {
    accessorKey: "type",
    header: "仓库属性",
    cell: ({ row }) => (row.original.type === "NORMAL" ? "普通仓" : "售后仓"),
  },
];

"use client";

import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import type { Supplier } from "@/features/supplier";

const columnHelper = createColumnHelper<Supplier>();

export const useSupplierColumns = () => {
  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "供应商名",
      }),
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right" },
        size: 80,
        cell: ({ row }) => {
          const actions: TableAction<Supplier>[] = [
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70!",
              handler: () => {},
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
    ],
    [],
  );

  return { columns };
};

"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Eye, PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import type { Reseller } from "@/features/reseller";
import { permissions, routes } from "@/lib/route";

import { useReseller } from "./use-reseller";

const columnHelper = createColumnHelper<Reseller>();

export const useResellerColumns = () => {
  const { showDeleteResellerConfirmation, showResellerDetail } = useReseller();

  return [
    columnHelper.accessor("name", {
      header: "经销商名",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => <pre>{row.original.name}</pre>,
    }),
    columnHelper.accessor("lastOutboundQty", {
      header: "最近出库数量",
      size: 120,
    }),
    columnHelper.accessor(
      (row) => (row.lastOutboundAt ? ymdhms(row.lastOutboundAt) : "--"),
      {
        id: "lastOutboundAt",
        header: "最近出库时间",
        enableSorting: true,
        size: 176,
      },
    ),
    columnHelper.accessor("totalOutboundQty", {
      header: "总出库数量",
      size: 104,
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      size: 104,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<Reseller>[] = [
          {
            type: "link",
            label: "编辑",
            icon: PenLine,
            href: routes.apps.stock.reseller.edit.path(row.original.id),
            permissions: routes.apps.stock.reseller.edit.permissions,
          },
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            handler: () => showResellerDetail(row.original),
            permissions: routes.apps.stock.reseller.show.permissions,
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            handler: () => showDeleteResellerConfirmation(row.original.id),
            permissions: [permissions.reseller.delete],
            className: "text-error/70! hover:bg-error/5!",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

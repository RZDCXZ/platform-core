"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Eye, Pencil, Trash } from "@repo/ui/icons";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import type { Reseller } from "@/features/reseller";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<Reseller>();

export const getResellerColumns = ({
  onDelete,
}: {
  onDelete: (id: string) => void;
}) => [
  columnHelper.accessor("id", {
    header: "经销商 ID",
  }),
  columnHelper.accessor("name", {
    header: "经销商名",
  }),
  columnHelper.accessor("lastOutboundQty", {
    header: "最近出库数量",
  }),
  columnHelper.accessor(
    (row) => (row.lastOutboundAt ? ymdhms(row.lastOutboundAt) : "--"),
    {
      id: "lastOutboundAt",
      header: "最近出库时间",
      enableSorting: true,
    },
  ),
  columnHelper.accessor("totalOutboundQty", {
    header: "总出库量",
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => (
      <ResellerTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];

function ResellerTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard
        requiredPermissions={routes.apps.stock.reseller.edit.permissions}
      >
        <Link
          aria-label="Edit reseller link"
          href={routes.apps.stock.reseller.edit.path(id)}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <Button
            aria-label="Edit reseller"
            color="ghost"
            shape="square"
            size="sm"
          >
            <Pencil className="text-base-content/70" size={15} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={routes.apps.stock.reseller.show.permissions}
      >
        <Link
          aria-label="Show reseller link"
          href={routes.apps.stock.reseller.show.path(id)}
        >
          <Button
            aria-label="Show reseller"
            color="ghost"
            shape="square"
            size="sm"
          >
            <Eye className="text-base-content/70" size={16} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.reseller.delete]}>
        <Button
          aria-label="Delete reseller"
          className="!text-error/70 hover:!bg-error/20"
          color="ghost"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(id);
          }}
          shape="square"
          size="sm"
        >
          <Trash size={16} />
        </Button>
      </PermissionGuard>
    </div>
  );
}

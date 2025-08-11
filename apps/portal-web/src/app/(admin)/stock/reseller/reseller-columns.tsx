"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Eye, PenLine, Trash2 } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Reseller } from "@/features/reseller";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<Reseller>();

export const getResellerColumns = ({
  onDelete,
  onShowDetail,
}: {
  onDelete: (id: string) => void;
  onShowDetail: (reseller: Reseller) => void;
}) => [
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
      cell: ({ row }) => (
        <ResellerTableAction
          id={row.original.id}
          onDelete={onDelete}
          reseller={row.original}
          onShowDetail={onShowDetail}
        />
      ),
    }),
  ];

function ResellerTableAction({
  onDelete,
  id,
  reseller,
  onShowDetail,
}: {
  onDelete: (id: string) => void;
  id: string;
  reseller: Reseller;
  onShowDetail: (reseller: Reseller) => void;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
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
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Edit reseller"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
                <PenLine className="text-base-content/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={routes.apps.stock.reseller.show.permissions}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show reseller"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(reseller);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.reseller.delete]}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Delete reseller"
              className="text-error/70! hover:bg-error/5! !h-4 !p-0"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(id);
              }}
              size="sm"
            >
              <Trash2 size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>删除</TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}

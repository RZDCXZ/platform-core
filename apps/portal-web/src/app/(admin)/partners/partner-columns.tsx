"use client";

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
import type { Partner } from "@/features/partner";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<Partner>();
export const getPartnerColumns = ({
  onDelete,
}: {
  onDelete: (id: string) => void;
}) => [
  columnHelper.accessor("name", {
    header: "名称",
  }),
  columnHelper.accessor("loginNsKey", {
    header: "登录命名空间",
  }),
  columnHelper.accessor("loginEmailDomain", {
    header: "登录邮箱域",
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => (
      <PartnerTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];
function PartnerTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit">
      <PermissionGuard
        requiredPermissions={routes.apps.partner.edit.permissions}
      >
        <Link
          aria-label="Edit partner link"
          href={routes.apps.partner.edit.path(id)}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Dummy edit partner"
                variant="ghost"
                data-cy="partner-edit-button"
                size="sm"
              >
                <PenLine size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>
      <PermissionGuard
        requiredPermissions={routes.apps.partner.show.permissions}
      >
        <Link
          aria-label="Show partner link"
          href={routes.apps.partner.show.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show partner"
                variant="ghost"
                data-cy="partner-detail-button"
                size="sm"
              >
                <Eye size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.partner.delete]}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Dummy delete partner"
              className="text-error/70! hover:bg-error/20!"
              variant="ghost"
              data-cy="partner-delete-button"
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

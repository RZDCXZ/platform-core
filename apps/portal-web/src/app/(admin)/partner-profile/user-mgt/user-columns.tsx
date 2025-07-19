"use client";

import { Eye, PenLine, Trash2 } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<User>();

export const getUserColumns = ({
  onDelete,
}: {
  onDelete: (id: string) => void;
}) => [
  columnHelper.accessor("nickname", {
    header: "昵称",
  }),
  columnHelper.accessor("email", {
    header: "邮箱",
  }),
  columnHelper.accessor("roles", {
    header: "许可角色",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-3 py-4">
        {row.original.roles?.map((role, index) => (
          <Badge
            className="!text-foreground rounded-lg"
            variant="secondary"
            key={`role-${index + 1}`}
          >
            {getRoleText(role)}
          </Badge>
        ))}
      </div>
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => (
      <UserTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];

function UserTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit">
      <PermissionGuard
        requiredPermissions={routes.apps.partnerProfile.user.edit.permissions}
      >
        <Link
          aria-label="Edit user link"
          href={routes.apps.partnerProfile.user.edit.path(id)}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Edit user"
                color="ghost"
                className="h-8 w-8"
                data-cy="user-edit"
                size="sm"
                variant="link"
              >
                <PenLine className="text-foreground/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={routes.apps.partnerProfile.user.show.permissions}
      >
        <Link
          aria-label="Show user link"
          href={routes.apps.partnerProfile.user.show.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show user"
                color="ghost"
                data-cy="user-view"
                className="h-8 w-8"
                size="sm"
                variant="link"
              >
                <Eye className="text-foreground/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={[permissions.partnerProfile.delete]}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Delete user"
              className="text-error/70! h-8 w-8"
              color="ghost"
              data-cy="user-delete"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(id);
              }}
              size="sm"
              variant="link"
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

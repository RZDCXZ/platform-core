"use client";

import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Eye, Pencil, Trash } from "@repo/ui/icons";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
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
      <div className="flex flex-wrap gap-3">
        {row.original.roles?.map((role, index) => (
          <Badge
            className="!text-base-content/80"
            key={`role-${index + 1}`}
            size="md"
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
    <div className="inline-flex w-fit space-x-2">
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
          <Button
            aria-label="Edit user"
            color="ghost"
            data-cy="user-edit"
            shape="square"
            size="sm"
          >
            <Pencil className="text-base-content/70" size={15} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={routes.apps.partnerProfile.user.show.permissions}
      >
        <Link
          aria-label="Show user link"
          href={routes.apps.partnerProfile.user.show.path(id)}
        >
          <Button
            aria-label="Show user"
            color="ghost"
            data-cy="user-view"
            shape="square"
            size="sm"
          >
            <Eye className="text-base-content/70" size={16} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard
        requiredPermissions={[permissions.partnerProfile.delete]}
      >
        <Button
          aria-label="Delete user"
          className="!text-error/70 hover:!bg-error/20"
          color="ghost"
          data-cy="user-delete"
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

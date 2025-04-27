"use client";

import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Eye, Pencil, Trash } from "@repo/ui/icons";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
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
    header: "Login Ns Key",
  }),
  columnHelper.accessor("loginEmailDomain", {
    header: "Login Email Domain",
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
    <div className="inline-flex w-fit space-x-2">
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
          <Button
            aria-label="Dummy edit partner"
            color="ghost"
            data-cy="partner-edit-button"
            shape="square"
            size="sm"
          >
            <Pencil className="text-base-content/70" size={15} />
          </Button>
        </Link>
      </PermissionGuard>
      <PermissionGuard
        requiredPermissions={routes.apps.partner.show.permissions}
      >
        <Link
          aria-label="Show partner link"
          href={routes.apps.partner.show.path(id)}
        >
          <Button
            aria-label="Show partner"
            color="ghost"
            data-cy="partner-detail-button"
            shape="square"
            size="sm"
          >
            <Eye className="text-base-content/70" size={16} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.partner.delete]}>
        <Button
          aria-label="Dummy delete partner"
          className="!text-error/70 hover:!bg-error/20"
          color="ghost"
          data-cy="partner-delete-button"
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

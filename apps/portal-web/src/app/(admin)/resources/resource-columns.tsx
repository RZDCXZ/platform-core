"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { FileThumbnail } from "@repo/ui/file-preview";
import { Eye, Pencil, Trash } from "@repo/ui/icons";
import { Tooltip } from "@repo/ui/tooltip";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import type { Resource } from "@/features/resource";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<Resource>();

export const getResourceColumns = ({
  onDelete,
}: {
  onDelete: (id: string) => void;
}) => {
  return [
    columnHelper.accessor("id", {
      header: "资源 ID",
    }),

    columnHelper.accessor("name", {
      header: "资源",
      cell: ({ row }) => (
        <div className="flex gap-3 items-center">
          {row.original.url ? <FileThumbnail file={row.original.url} /> : null}
          <div>{row.original.name}</div>
        </div>
      ),
    }),

    columnHelper.accessor("labels", {
      header: "标签",
      cell: ({ row }) => (
        <div className="flex gap-3 flex-wrap w-80">
          {row.original.labels?.map((label, index) => (
            <Badge
              className="!text-base-content/80"
              key={`role-${index + 1}`}
              size="md"
            >
              {label.name}
            </Badge>
          ))}
        </div>
      ),
    }),

    columnHelper.accessor("contentType", {
      header: "文件类型",
      cell: ({ row }) => (
        <Tooltip message={row.original.contentType || ""}>
          <div className="max-w-[200px] truncate">
            {row.original.contentType}
          </div>
        </Tooltip>
      ),
    }),

    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "创建时间",
        enableSorting: true,
      },
    ),
    columnHelper.accessor(
      (row) => (row.updateAt ? ymdhms(row.updateAt) : "--"),
      {
        id: "updateAt",
        header: "更新时间",
        enableSorting: true,
      },
    ),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => (
        <ResourceTableAction id={row.original.id} onDelete={onDelete} />
      ),
    }),
  ];
};
function ResourceTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard
        requiredPermissions={routes.apps.resource.edit.permissions}
      >
        <Link
          aria-label="Edit resource link"
          href={routes.apps.resource.edit.path(id)}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <Button
            aria-label="Dummy edit resource"
            color="ghost"
            shape="square"
            size="sm"
          >
            <Pencil className="text-base-content/70" size={15} />
          </Button>
        </Link>
      </PermissionGuard>
      <PermissionGuard
        requiredPermissions={routes.apps.resource.show.permissions}
      >
        <Link
          aria-label="Show resource link"
          href={routes.apps.resource.show.path(id)}
        >
          <Button
            aria-label="Show resource"
            color="ghost"
            shape="square"
            size="sm"
          >
            <Eye className="text-base-content/70" size={16} />
          </Button>
        </Link>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.resource.delete]}>
        <Button
          aria-label="Dummy delete resource"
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

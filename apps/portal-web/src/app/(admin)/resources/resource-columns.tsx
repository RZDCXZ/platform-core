"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Eye, PenLine, Trash2 } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { TextTruncate } from "@/components/text-truncate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Resource } from "@/features/resource";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<Resource>();

export const getResourceColumns = ({
  onDelete,
}: {
  onDelete: (id: string) => void;
}) => [
  columnHelper.accessor("url", {
    header: "资源",
    size: 160,
    cell: ({ row }) => (
      <div className="flex items-center">
        {row.original.url ? (
          <FilePreview
            className="border-1 h-[44px] w-[44px] rounded"
            fileThumbnailClassName="![width:auto] ![height:auto] object-contain！"
            file={row.original.url}
          />
        ) : null}
      </div>
    ),
  }),
  columnHelper.accessor("name", {
    header: "资源名",
    size: 160,
    cell: ({ row }) => (
      <div className="flex items-center text-sm font-normal leading-5">
        <Tooltip>
          <TooltipTrigger>
            <div className="max-w-[160px] truncate">{row.original.name}</div>
          </TooltipTrigger>
          <TooltipContent className="max-w-50 whitespace-normal">
            <p>{row.original.name || ""}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    ),
  }),
  columnHelper.accessor("labels", {
    header: "标签",
    size: 160,
    cell: ({ row }) => (
      <div className="flex w-40 flex-wrap gap-3">
        {row.original.labels?.map((label, index) => (
          <Badge
            className="truncate"
            key={`role-${index + 1}`}
            style={{ color: label.color, backgroundColor: `${label.color}1A` }}
          >
            <TextTruncate maxLength={10} text={label.name} />
          </Badge>
        ))}
      </div>
    ),
  }),

  columnHelper.accessor("contentType", {
    header: "文件类型",
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger>
          <div className="max-w-[200px] truncate">
            {row.original.contentType}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{row.original.contentType || ""}</p>
        </TooltipContent>
      </Tooltip>
    ),
  }),

  columnHelper.accessor((row) => (row.createAt ? ymdhms(row.createAt) : "--"), {
    id: "createAt",
    header: "创建时间",
    enableSorting: true,
  }),
  columnHelper.accessor((row) => (row.updateAt ? ymdhms(row.updateAt) : "--"), {
    id: "updateAt",
    header: "更新时间",
    enableSorting: true,
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => (
      <ResourceTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];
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
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Dummy edit resource"
                variant="ghost"
                size="sm"
              >
                <PenLine className="text-base-content/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>
      <PermissionGuard
        requiredPermissions={routes.apps.resource.show.permissions}
      >
        <Link
          aria-label="Show resource link"
          href={routes.apps.resource.show.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button aria-label="Show resource" variant="ghost" size="sm">
                <Eye className="text-base-content/70" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.resource.delete]}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Dummy delete resource"
              className="text-error/70! hover:bg-error/20!"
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

"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Eye, PenLine, Trash2, Link as LinkIcon } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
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
  onShowDetail,
  onCopyLink,
  onEdit,
}: {
  onDelete: (id: string) => void;
  onShowDetail: (resource: Resource) => void;
  onCopyLink: (link: string) => void;
  onEdit: (resource: Resource) => void;
}) => [
  columnHelper.accessor("url", {
    header: "资源",
    size: 216,
    meta: {
      fixed: "left",
    },
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.url ? (
          <FilePreview
            className="flex-shrink-0 rounded"
            file={row.original.url}
            objectFit="cover"
          />
        ) : null}
        <TextTruncate text={row.original.name} />
      </div>
    ),
  }),
  columnHelper.accessor("labels", {
    header: "标签",
    cell: ({ row }) => (
      <div className="max-w-100">
        <SmartTagList
          tags={(row.original.labels || []).map((label) => ({
            value: label.id,
            label: label.name,
            color: label.color,
          }))}
          renderType="tag"
          className="w-full"
        />
      </div>
    ),
  }),
  columnHelper.accessor("contentType", {
    header: "文件类型",
    size: 160,
    cell: ({ row }) => (
      <TextTruncate text={row.original.contentType || ""} />
    ),
  }),
  columnHelper.accessor((row) => (row.createAt ? ymdhms(row.createAt) : "--"), {
    id: "createAt",
    header: "创建时间",
    size: 160,
    enableSorting: true,
  }),
  columnHelper.accessor((row) => (row.updateAt ? ymdhms(row.updateAt) : "--"), {
    id: "updateAt",
    header: "更新时间",
    size: 160,
    enableSorting: true,
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    size: 128,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => (
      <ResourceTableAction
        resource={row.original}
        onDelete={onDelete}
        onShowDetail={onShowDetail}
        onCopyLink={onCopyLink}
        onEdit={onEdit}
      />
    ),
  }),
];

function ResourceTableAction({
  onDelete,
  onShowDetail,
  onCopyLink,
  onEdit,
  resource,
}: {
  onDelete: (id: string) => void;
  onShowDetail: (resource: Resource) => void;
  onCopyLink: (link: string) => void;
  onEdit: (resource: Resource) => void;
  resource: Resource;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="Copy resource link"
            variant="ghost"
            size="sm"
            className="!h-4 !p-0"
            onClick={(event) => {
              event.stopPropagation();
              onCopyLink(resource.url!);
            }}
          >
            <LinkIcon className="text-base-content/70" size={16} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>复制链接</TooltipContent>
      </Tooltip>

      <PermissionGuard
        requiredPermissions={routes.apps.resource.edit.permissions}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Edit resource"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(resource);
              }}
            >
              <PenLine className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>编辑</TooltipContent>
        </Tooltip>
      </PermissionGuard>
      <PermissionGuard
        requiredPermissions={routes.apps.resource.show.permissions}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show resource"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(resource);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>

      <PermissionGuard requiredPermissions={[permissions.resource.delete]}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Dummy delete resource"
              className="text-error/70! hover:bg-error/5! !h-4 !p-0"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(resource.id);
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

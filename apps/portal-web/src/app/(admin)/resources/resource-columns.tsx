"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Eye, PenLine, Trash2, Link as LinkIcon } from "lucide-react";

import { createColumnHelper, TableAction, TableActions } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import type { Resource } from "@/features/resource";
import { permissions } from "@/lib/route";

import { useResource } from "./use-resource";

const columnHelper = createColumnHelper<Resource>();

export const useResourceColumns = () => {
  const {
    showDeleteResourceConfirmation,
    showResourceDetail,
    handleCopyResourceLink,
    showResourceEdit,

  } = useResource();
  return [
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
      size: 132,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<Resource>[] = [
          {
            type: "button",
            label: "复制链接",
            icon: LinkIcon,
            handler: () => handleCopyResourceLink(row.original.url!),
          },
          {
            type: "button",
            label: "编辑",
            icon: PenLine,
            permissions: [permissions.resource.edit],
            handler: (data) => showResourceEdit(data),
          },
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            permissions: [permissions.resource.view],
            handler: (data) => showResourceDetail(data),
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.resource.delete],
            handler: () => {
              showDeleteResourceConfirmation(row.original.id);
            },
            className: "text-error hover:text-error",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};


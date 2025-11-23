"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, PenLine, Trash2, Link as LinkIcon } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import type { Resource } from "@/features/resource";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteResourceById } from "./action";
import { useResource } from "./use-resource";

const columnHelper = createColumnHelper<Resource>();

export const useResourceColumns = () => {
  const {
    showResourceDetail,
    handleCopyResourceLink,
    showResourceEdit,
  } = useResource();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (resource: Resource) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除资源 <b>{resource.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteResourceById(resource.id);
          if (response.success) {
            toaster.success("资源删除成功");
          } else {
            toaster.error(response.message || "资源删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };
  return [
    columnHelper.accessor("url", {
      header: "资源",
      maxSize: 480,
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.url ? (
            <FileThumbnail
              key={row.original.url}
              className="flex-shrink-0"
              fileUrl={row.original.url}
            />
          ) : null}
          <TextTruncate text={row.original.name} />
        </div>
      ),
    }),
    columnHelper.accessor("labels", {
      header: "标签",
      cell: ({ row }) => (
        <SmartTagList
          tags={(row.original.labels || []).map((label) => ({
            value: label.id,
            label: label.name,
            color: label.color,
          }))}
          renderType="tag"
          preferredWidth={480}
        />
      ),
    }),
    columnHelper.accessor("contentType", {
      header: "文件类型",
      cell: ({ row }) => <TextTruncate text={row.original.contentType || ""} />,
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
              handleDelete(row.original);
            },
            className: "text-error hover:text-error",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

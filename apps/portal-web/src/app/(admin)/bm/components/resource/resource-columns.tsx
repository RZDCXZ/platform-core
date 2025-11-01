import { copyToClipboard } from "@repo/ts-utils/copy";
import { Link, Trash2 } from "lucide-react";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { MIME_TYPE_MAP } from "@/components/file-upload/constants";
import dayjs from "@/dayjs-config";
import type { MaterialResource } from "@/features/material/type";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

// 从 URL 获取 MIME 类型
const getMimeTypeFromUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    const ext = urlObj.pathname.split(".").pop()?.toLowerCase() || "";
    return MIME_TYPE_MAP[ext] || MIME_TYPE_MAP.default;
  } catch {
    return MIME_TYPE_MAP.default;
  }
};

const columnHelper = createColumnHelper<MaterialResource>();

export const useResourceColumns = ({
  archived = false,
}: {
  archived?: boolean;
}) => {
  const toaster = useToast();
  const { showDeleteConfirm } = useResource();
  return [
    columnHelper.accessor("url", {
      id: "url",
      header: "资源",
      cell: ({ row }) =>
        row.original.url ? (
          <FilePreview
            file={row.original.url}
            className="rounded bg-transparent"
            controllPreview={true}
          />
        ) : null,
    }),
    columnHelper.accessor("name", {
      id: "name",
      header: "文件名"
    }),
    columnHelper.display({
      id: "format",
      header: "格式",
      cell: ({ row }) => {
        const mimeType = getMimeTypeFromUrl(row.original.url);
        return <div>{mimeType}</div>;
      },
    }),
    columnHelper.accessor("createAt", {
      header: "上传日期",
      cell: ({ getValue }) => {
        const date = getValue();
        return date ? dayjs(date).format("YYYY-MM-DD HH:mm:ss") : "--";
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<MaterialResource>[] = [
          {
            type: "button",
            label: "复制链接",
            icon: Link,
            permissions: [permissions.bm.material.view],
            handler: () => {
              if (row.original.url) {
                copyToClipboard(row.original.url);
                toaster.success("链接已复制到剪贴板");
              }
            },
          },
          ...(archived
            ? []
            : [
              {
                type: "button" as const,
                label: "删除",
                icon: Trash2,
                className: "text-error/70! hover:bg-error/5!",
                permissions: [permissions.bm.material.edit],
                handler: () => {
                  showDeleteConfirm(row.original);
                },
              },
            ]),
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

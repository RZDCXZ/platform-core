import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Link, Trash2 } from "lucide-react";

import { editMaterialResourceSchema } from "@/app/(admin)/bm/schema";
import {
  createColumnHelper,
  EditableCellUpload,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { MIME_TYPE_MAP } from "@/components/file-upload/constants";
import dayjs from "@/dayjs-config";
import type { MaterialResource } from "@/features/material/type";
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
  return [
    columnHelper.accessor("url", {
      id: "url",
      header: "资源",
      cell: ({ row, table }) =>
        archived ? (
          row.original.url ? (
            <FilePreview
              file={row.original.url}
              className="h-11 w-11 rounded"
            />
          ) : (
            <div className="bg-muted flex h-11 w-11 items-center justify-center rounded text-xs">
              暂无
            </div>
          )
        ) : (
          <EditableCellUpload
            columnId="resources"
            editorProps={{
              accept: "image/* ,video/*",
              defaultFiles: row.original.url ? [row.original.url] : [],
              multiple: false,
              maxFiles: 1,
              dir: uploadPaths.material.resource(row.original.id),
            }}
            rowIndex={row.index}
            schema={editMaterialResourceSchema.shape.url}
            table={table}
            updateField={() => {}}
            uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
            uploadItemClassName="w-11 h-11 rounded border-0"
            uploadItemPreviewClassName="rounded"
            iconClassName="size-3"
            overlayClassName="rounded"
          />
        ),
    }),
    columnHelper.accessor("name", {
      id: "name",
      header: "文件名",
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
      cell: ({ row }) => {
        const actions: TableAction<MaterialResource>[] = [
          {
            type: "button",
            label: "复制链接",
            icon: Link,
            permissions: [permissions.bm.material.view],
            handler: () => {
              if (row.original.url) {
                navigator.clipboard.writeText(row.original.url);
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
                  permissions: [permissions.bm.material.delete],
                  handler: () => {},
                },
              ]),
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

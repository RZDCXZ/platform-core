import { copyToClipboard } from "@repo/ts-utils/copy";
import { Link, Trash2 } from "lucide-react";
import { useCallback } from "react";

import { deleteMaterialResourceAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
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
  const { confirm } = useConfirmDialog();
  const { currentMaterial, setCurrentMaterial } = useMaterial();

  const handleDelete = useCallback(
    async (resource: MaterialResource) => {
      if (!currentMaterial?.id) return;
      try {
        await confirm({
          title: "确认删除",
          description: `您即将删除资源: ${resource.name}。您确定要继续吗？`,
          onConfirm: async () => {
            const response = await deleteMaterialResourceAction(
              currentMaterial.id,
              resource.id,
            );
            if (response.success) {
              toaster.success("资源删除成功");
              setCurrentMaterial((pre) => ({
                ...pre!,
                resources: pre!.resources.filter((t) => t.id !== resource.id),
              }));
            } else {
              toaster.error(response.message || "资源删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, currentMaterial, setCurrentMaterial, toaster],
  );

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
                  handler: handleDelete,
                },
              ]),
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { ymdhms } from "@repo/ts-utils/time";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  EditableCellUploader,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileTypeAlias } from "@/components/uploader/types";
import { PresetPrompt } from "@/features/preset-prompt";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deletePresetPromptAction, updatePresetPromptAction } from "./action";
import { editPresetPromptSchema } from "./schema";

const columnHelper = createColumnHelper<PresetPrompt>();

export const usePresetPromptColumns = () => {
  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const router = useRouter();

  const handleDelete = async (presetPrompt: PresetPrompt) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除预设提示词 <b>{presetPrompt.title}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await callActionWithIntercept(
            () => deletePresetPromptAction(presetPrompt.id),
            { toast: toaster },
          );

          // 如果返回 null，说明已经被拦截处理了（权限错误或404）
          if (!response) return;

          if (response.success) {
            toaster.success("预设提示词删除成功");
          } else {
            toaster.error(response.message || "预设提示词删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleUpdatePresetPrompt = async (
    albumId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const response = await callActionWithIntercept(
        () => updatePresetPromptAction(albumId, { [columnId]: value }),
        { toast: toaster },
      );

      // 如果返回 null，说明已经被拦截处理了（权限错误或404）
      if (!response) return;

      if (response.success) {
        toaster.success("预设提示词更新成功");
      } else {
        toaster.error(response.message || "预设提示词更新失败");
        router.refresh();
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    columnHelper.accessor("title", {
      id: "title",
      header: "提示词标题",
      meta: {
        fixed: "left",
        inlineEditing: true,
      },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editPresetPromptSchema.shape.title}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdatePresetPrompt(row.original.id, columnId, value)
          }
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
          value={cell.getValue()}
        />
      ),
    }),

    columnHelper.accessor("prompt", {
      id: "prompt",
      header: "提示词内容",
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="prompt"
          rowIndex={row.index}
          schema={editPresetPromptSchema.shape.data}
          title={`预设提示词"${row.original.title}"的提示词内容`}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdatePresetPrompt(row.original.id, columnId, value)
          }
          value={getValue()}
        />
      ),
    }),

    columnHelper.accessor("icon", {
      id: "icon",
      header: "提示词图标",
      cell: ({ row, table }) => (
        <EditableCellUploader
          columnId="icon"
          key={row.original.id}
          rowIndex={row.index}
          schema={editPresetPromptSchema.shape.icon}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdatePresetPrompt(row.original.id, columnId, value)
          }
          editorProps={{
            accept: [FileTypeAlias.IMAGE],
            upload: {
              uploadDir: uploadPaths.presetPrompt.icon(row.original.id),
            },
          }}
          value={row.original.icon}
        />
      ),
    }),

    columnHelper.accessor("displayOrder", {
      id: "displayOrder",
      header: "展示顺序",
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="displayOrder"
          onlyNumber
          rowIndex={row.index}
          schema={editPresetPromptSchema.shape.displayOrder}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdatePresetPrompt(row.original.id, columnId, value)
          }
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
          value={cell.getValue() || 0}
        />
      ),
    }),

    columnHelper.accessor("id", {
      header: "提示词 ID",
      size: 220,
      cell: ({ row }) => <span className="font-mono">{row.original.id}</span>,
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),

    // 操作列
    ...(canDelete
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: { fixed: "right", tabs: ["base-info"] },
            cell: ({ row }) => {
              const actions: TableAction<PresetPrompt>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  className: "text-error/70! hover:bg-error/5!",
                  permissions: [permissions.dce.delete],
                  handler: () => handleDelete(row.original),
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};

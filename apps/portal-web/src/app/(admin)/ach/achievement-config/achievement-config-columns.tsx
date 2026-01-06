"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { ymdhms } from "@repo/ts-utils/time";
import { Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  EditableCellUploader,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileTypeAlias } from "@/components/uploader/types";
import { Achievement } from "@/features/achievement";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteAchievementAction, updateAchievementAction } from "./action";
import { editAchievementSchema } from "./schema";
import { useAchievementConfig } from "./use-achievement-config";

const columnHelper = createColumnHelper<Achievement>();

export const useAchConfigColumns = () => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();
  const { achievementTypeOptions } = useAchievementConfig();

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.ach.config.delete],
  });

  const handleUpdate = useCallback(
    async (id: string, columnId: string, value: unknown) => {
      try {
        const res = await callActionWithIntercept(
          () => updateAchievementAction(id, { [columnId]: value }),
          { toast: toaster },
        );

        if (!res) return;
        if (res.success) {
          toaster.success("成就列表更新成功");
        } else if (res.errors) {
          const errorMessages = Object.values(res.errors);
          const errorMessage = errorMessages[0] || "成就列表更新失败";
          toaster.error(errorMessage);
        } else {
          toaster.error(res.message || "成就列表更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster],
  );

  const handleDelete = useCallback(
    async (toDelete: Achievement) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除成就 <b>{toDelete.name}</b>。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteAchievementAction(toDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("成就删除成功");
            } else {
              toaster.error(response.message || "成就删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [toaster, confirm],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "成就名",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            table={table}
            schema={editAchievementSchema.shape.name}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            maxWidth={144}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),
      columnHelper.accessor((row) => row.achievementType.id, {
        id: "achievementTypeId",
        header: "成就分类",
        size: 400,
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="achievementTypeId"
            editorProps={{
              options: achievementTypeOptions,
              classNames: "w-full",
              multiple: false,
              placeholder: "请选择成就分类",
              searchAble: true,
              renderValue: () => row.original.achievementType.name,
            }}
            dataFieldName="achievementType.id"
            rowIndex={row.index}
            schema={editAchievementSchema.shape.achievementTypeId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.achievementType.id}
          />
        ),
      }),
      columnHelper.accessor("matchingPrompt", {
        id: "matchingPrompt",
        header: "匹配提示词",
        meta: { inlineEditing: true },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="matchingPrompt"
            rowIndex={row.index}
            schema={editAchievementSchema.shape.matchingPrompt}
            table={table}
            title={`成就"${row.original.name}"的匹配提示词`}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("summary", {
        id: "summary",
        header: "简要介绍",
        meta: { inlineEditing: true },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="summary"
            rowIndex={row.index}
            schema={editAchievementSchema.shape.summary}
            table={table}
            title={`成就"${row.original.name}"的简要介绍`}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("detail", {
        id: "detail",
        header: "详细介绍",
        meta: { inlineEditing: true },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="detail"
            rowIndex={row.index}
            schema={editAchievementSchema.shape.detail}
            table={table}
            title={`成就"${row.original.name}"的详细介绍`}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("badge", {
        id: "badge",
        header: "徽章(完成)",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellUploader
            columnId="badge"
            key={row.original.id}
            rowIndex={row.index}
            schema={editAchievementSchema.shape.badge}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            editorProps={{
              accept: [FileTypeAlias.IMAGE],
              upload: {
                uploadDir: uploadPaths.achievement.badge(row.original.id),
              },
            }}
            value={row.original.badge}
          />
        ),
      }),
      columnHelper.accessor("badgeInactive", {
        id: "badgeInactive",
        header: "徽章(未完成)",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellUploader
            columnId="badgeInactive"
            key={row.original.id}
            rowIndex={row.index}
            schema={editAchievementSchema.shape.badgeInactive}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            editorProps={{
              accept: [FileTypeAlias.IMAGE],
              upload: {
                uploadDir: uploadPaths.achievement.badgeInactive(
                  row.original.id,
                ),
              },
            }}
            value={row.original.badgeInactive}
          />
        ),
      }),
      columnHelper.accessor("displayOrder", {
        id: "displayOrder",
        header: "展示顺序",
        size: 120,
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellInput
            columnId="displayOrder"
            rowIndex={row.index}
            schema={editAchievementSchema.shape.displayOrder}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.displayOrder}
            dataFieldName="displayOrder"
            editorProps={{ classNames: { wrapper: "w-[120px]" } }}
            onlyNumber
          />
        ),
      }),
      columnHelper.accessor("id", {
        header: "成就 ID",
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
              meta: {
                fixed: "right",
              },
              cell: ({ row }) => {
                const actions: TableAction<Achievement>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    permissions: [permissions.ach.config.delete],
                    handler: handleDelete,
                    className: "text-error/70! hover:bg-error/5!",
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [handleUpdate, achievementTypeOptions, canDelete, handleDelete],
  );
  return columns;
};

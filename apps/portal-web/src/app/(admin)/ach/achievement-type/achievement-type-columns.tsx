"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  EditableCellInput,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { AchievementType } from "@/features/achievement-type";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import {
  deleteAchievementTypeAction,
  updateAchievementTypeAction,
} from "./action";
import { editAchievementTypeSchema } from "./schema";

const columnHelper = createColumnHelper<AchievementType>();

export const useAchievementTypeColumns = () => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.ach.type.delete],
  });

  const handleUpdate = useCallback(
    async (id: string, columnId: string, value: unknown) => {
      try {
        const res = await callActionWithIntercept(
          () => updateAchievementTypeAction(id, { [columnId]: value }),
          { toast: toaster },
        );

        if (!res) return;
        if (res.success) {
          toaster.success("成就分类更新成功");
        } else if (res.errors) {
          const errorMessages = Object.values(res.errors);
          const errorMessage = errorMessages[0] || "成就分类更新失败";
          toaster.error(errorMessage);
        } else {
          toaster.error(res.message || "成就分类更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster],
  );

  const handleDelete = useCallback(
    async (toDelete: AchievementType) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除成就分类 <b>{toDelete.name}</b>。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteAchievementTypeAction(toDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("成就分类删除成功");
            } else {
              toaster.error(response.message || "成就分类删除失败");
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
        header: "成就分类名",
        meta: { inlineEditing: true, fixed: "left" },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            table={table}
            schema={editAchievementTypeSchema.shape.name}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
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
            schema={editAchievementTypeSchema.shape.displayOrder}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.displayOrder ?? 0}
            dataFieldName="displayOrder"
            editorProps={{ classNames: { wrapper: "w-[120px]" } }}
            onlyNumber
          />
        ),
      }),
      columnHelper.accessor("id", {
        header: "成就分类 ID",
        cell: ({ row }) => (
          <span className="font-mono">{row.original.id}</span>
        ),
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
              const actions: TableAction<AchievementType>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  permissions: [permissions.ach.type.delete],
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
    [handleUpdate, canDelete, handleDelete],
  );
  return columns;
};


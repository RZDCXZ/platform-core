"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { Label } from "@/features/label";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteLabelAction } from "./action";
import { editLabelSchema } from "./schema";
import { useLabel } from "./use-label";

const columnHelper = createColumnHelper<Label>();

export const useLabelColumns = (onRefresh?: () => void) => {
  const { handleUpdateLabel } = useLabel();

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.label.delete],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = useCallback(
    async (labelToDelete: Label) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除Label <b>{labelToDelete.name}</b>。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteLabelAction(labelToDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("Label删除成功");
              onRefresh?.(); // 删除成功刷新数据
            } else {
              toaster.error(response.message || "Label删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, onRefresh, toaster],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "Label名",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            table={table}
            schema={editLabelSchema.shape.name}
            updateField={({ columnId, value }) =>
              handleUpdateLabel(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            maxWidth={184}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),

      columnHelper.accessor("description", {
        id: "description",
        header: "描述",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="description"
            rowIndex={row.index}
            table={table}
            schema={editLabelSchema.shape.description}
            updateField={({ columnId, value }) =>
              handleUpdateLabel(row.original.id, columnId, value)
            }
            value={cell.getValue() || ""}
            maxWidth={190}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),

      columnHelper.accessor("color", {
        id: "color",
        header: "颜色",
        maxSize: 144,
        cell: ({ cell, row, table }) => (
          <EditableCellColorPicker
            columnId="color"
            rowIndex={row.index}
            table={table}
            schema={editLabelSchema.shape.color}
            updateField={({ columnId, value }) =>
              handleUpdateLabel(row.original.id, columnId, value)
            }
            value={cell.getValue()}
          />
        ),
      }),

      ...(canDelete
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              meta: { fixed: "right" },
              size: 80,
              cell: ({ row }) => {
                const actions: TableAction<Label>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    className: "text-error/70! hover:bg-error/5!",
                    permissions: [permissions.dce.label.delete],
                    handler: handleDelete,
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [handleUpdateLabel, canDelete, handleDelete],
  );

  return { columns };
};

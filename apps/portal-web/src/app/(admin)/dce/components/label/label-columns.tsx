"use client";

import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import type { Label } from "@/features/label";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editLabelSchema } from "./schema";
import { useLabel } from "./use-label";

const columnHelper = createColumnHelper<Label>();

export const useLabelColumns = () => {
  const { handleUpdateLabel, showDeleteConfirm } = useLabel();

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.label.delete],
  });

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
                    handler: (label: Label) => {
                      showDeleteConfirm(label);
                    },
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [handleUpdateLabel, showDeleteConfirm, canDelete],
  );

  return { columns };
};

"use client";

import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  createColumnHelper,
  EditableCellInput,
  TableAction,
  TableActions,
} from "@/components/data-table";
import type { Supplier } from "@/features/supplier";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editSupplierSchema } from "./schema";
import { useSupplier } from "./use-supplier";

const columnHelper = createColumnHelper<Supplier>();

export const useSupplierColumns = () => {
  const { showDeleteConfirm } = useSupplier();
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.bm.supplier.manage],
  });

  const { handleUpdateSupplier } = useSupplier();
  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "供应商名",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            table={table}
            schema={editSupplierSchema.shape.name}
            updateField={({ columnId, value }) =>
              handleUpdateSupplier(row.original.id, columnId, value)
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
      ...(canDelete
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              meta: { fixed: "right" },
              size: 80,
              cell: ({ row }) => {
                const actions: TableAction<Supplier>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    className: "text-error/70!",
                    permissions: [permissions.bm.supplier.manage],
                    handler: (supplier: Supplier) => {
                      showDeleteConfirm(supplier);
                    },
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [showDeleteConfirm, canDelete, handleUpdateSupplier],
  );

  return { columns };
};

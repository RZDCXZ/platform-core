"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  EditableCellInput,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { Supplier } from "@/features/supplier";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteSupplierAction } from "./action";
import { editSupplierSchema } from "./schema";
import { useSupplier } from "./use-supplier";

const columnHelper = createColumnHelper<Supplier>();

export const useSupplierColumns = () => {
  const { refresh, handleUpdateSupplier } = useSupplier();
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.bm.supplier.manage],
  });
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = useCallback(
    async (supplier: Supplier) => {
      try {
        await confirm({
          title: "确认删除",
          description: `您即将删除供应商 ${supplier.name}。您确定要继续吗？`,
          onConfirm: async () => {
            // 不触发页面级 revalidate，避免弹窗因刷新而关闭
            const res = await deleteSupplierAction(supplier.id, false);
            if (res.success) {
              toaster.success("供应商删除成功");
              await refresh();
            } else {
              toaster.error(res.message || "供应商删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, refresh, toaster],
  );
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
                    className: "text-error/70! hover:bg-error/5!",
                    permissions: [permissions.bm.supplier.manage],
                    handler: handleDelete,
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [handleDelete, canDelete, handleUpdateSupplier],
  );

  return { columns };
};

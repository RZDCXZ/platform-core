"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { Reseller } from "@/features/reseller";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { deleteResellerById } from "./action";
import { editResellerSchema } from "./schema";
import { useReseller } from "./use-reseller";

const columnHelper = createColumnHelper<Reseller>();

export const useResellerColumns = () => {
  const { showResellerDetail, handleUpdateReseller } = useReseller();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (id: string, name: string) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除经销商 <b>{name}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteResellerById(id);
          if (response.success) {
            toaster.success("经销商删除成功");
          } else {
            toaster.error(response.message || "经销商删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  return [
    columnHelper.accessor("name", {
      header: "经销商名",
      maxSize: 480,
      meta: {
        fixed: "left",
        inlineEditing: true,
      },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editResellerSchema.shape.name}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdateReseller(row.original.id, columnId, value)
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
    columnHelper.accessor("description", {
      header: "描述",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="description"
          rowIndex={row.index}
          schema={editResellerSchema.shape.description}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdateReseller(row.original.id, columnId, value)
          }
          value={cell.getValue() || ""}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("lastOutboundQty", {
      header: "最近出库数量",
    }),
    columnHelper.accessor(
      (row) => (row.lastOutboundAt ? ymdhms(row.lastOutboundAt) : "--"),
      {
        id: "lastOutboundAt",
        header: "最近出库时间",
        enableSorting: true,
      },
    ),
    columnHelper.accessor("totalOutboundQty", {
      header: "总出库数量",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<Reseller>[] = [
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            handler: () => showResellerDetail(row.original),
            permissions: routes.apps.stock.reseller.show.permissions,
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            handler: () => {
              handleDelete(row.original.id, row.original.name);
            },
            permissions: [permissions.reseller.delete],
            className: "text-error/70! hover:bg-error/5!",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

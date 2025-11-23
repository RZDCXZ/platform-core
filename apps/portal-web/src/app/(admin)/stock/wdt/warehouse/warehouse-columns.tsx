"use client";

import { Trash2 } from "lucide-react";

import { updateWarehouseById } from "@/app/(admin)/stock/wdt/warehouse/action";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { wdtWarehouseSchema } from "./schema";
import { useWdtWarehouse, type ListWarehouse } from "./use-warehouse";

const columnHelper = createColumnHelper<ListWarehouse>();

export const useWdtWarehouseColumns = () => {
  const { warehouseList, id, canDelete } = useWdtWarehouse();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const handleUpdateWarehouse = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const warehouseToUpdate = warehouseList[rowIndex];
    // 创建一个新的仓库对象，其中 columnId 的值被更新为 value
    const updatedWarehouse = {
      ...warehouseToUpdate,
      [columnId]: value,
    };

    // 创建一个新的 warehouseList 数组，其中包含更新后的仓库对象
    const updatedWarehouseList = warehouseList.map((warehouse, index) =>
      index === rowIndex ? updatedWarehouse : warehouse,
    );
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: updatedWarehouseList,
      },
    };
    try {
      const response = await updateWarehouseById(id, transformedData);
      if (response.success) {
        toaster.success("仓库更新成功");
      } else {
        toaster.error(response.message || "仓库更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleDelete = async (warehouse: ListWarehouse) => {
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: warehouseList.filter(
          ({ id: warehouseId }) => warehouseId !== warehouse.id,
        ),
      },
    };
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除仓库 <b>{warehouse.name}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await updateWarehouseById(id, transformedData);
          if (response.success) {
            toaster.success("仓库删除成功");
          } else {
            toaster.error(response.message || "仓库删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  return [
    columnHelper.accessor("name", {
      header: "仓库名",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={wdtWarehouseSchema.shape.name}
          table={table}
          updateField={handleUpdateWarehouse}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("type", {
      header: "仓库属性",
      size: 120,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="type"
          editorProps={{
            options: [
              { label: "普通仓", value: "NORMAL" },
              { label: "售后仓", value: "AFTER_SALE" },
            ],
            searchAble: false,
            classNames: "h-[35px] text-sm",
          }}
          rowIndex={row.index}
          schema={wdtWarehouseSchema.shape.type}
          table={table}
          updateField={handleUpdateWarehouse}
          value={row.original.type}
        />
      ),
    }),
    ...(canDelete
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: {
              fixed: "right",
            },
            cell: ({ row }) => {
              const actions: TableAction<ListWarehouse>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  className: "text-error/70! hover:bg-error/20!",
                  permissions: [permissions.wdt.delete],
                  handler: (warehouse) => handleDelete(warehouse),
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};

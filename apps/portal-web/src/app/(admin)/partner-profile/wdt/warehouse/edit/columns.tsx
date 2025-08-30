"use client";

import { Trash2 } from "lucide-react";

import { updateWarehouseById } from "@/app/(admin)/partner-profile/user-mgt/action";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { wdtWarehouseEditSchema } from "./schema";
import {
  useEditPortalWarehouseList,
  type ListWarehouse,
} from "./use-edit-warehouse";

const columnHelper = createColumnHelper<ListWarehouse>();

export const useEditWarehouseColumns = () => {
  const { showDeleteConfirmation, setIsLoading, warehouseList, id } =
    useEditPortalWarehouseList();
  const toaster = useToast();

  const handleUpdateWarehouse = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);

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
      if (!response.success) {
        toaster.error(response.message || "仓库管理列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return [
    columnHelper.accessor("name", {
      header: "仓库名",
      maxSize: 480,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={wdtWarehouseEditSchema.shape.name}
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
          schema={wdtWarehouseEditSchema.shape.type}
          table={table}
          updateField={handleUpdateWarehouse}
          value={row.original.type}
        />
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<ListWarehouse>[] = [
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            className: "text-error/70! hover:bg-error/20!",
            permissions: [permissions.partnerProfile.delete],
            handler: (warehouse) => showDeleteConfirmation(warehouse.id),
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

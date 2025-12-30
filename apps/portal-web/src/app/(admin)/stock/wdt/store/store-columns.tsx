"use client";

import { Trash2 } from "lucide-react";

import type { TableAction, UpdateFieldDto } from "@/components/data-table";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateStoreById } from "./action";
import { wdtStoreEditSchema } from "./schema";
import { useStore, type ListStore } from "./use-store";

const columnHelper = createColumnHelper<ListStore>();

export const useStoreColumns = () => {
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const { resellers, storeList, id, canDelete } = useStore();

  const handleUpdateStore = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const storeToUpdate = storeList[rowIndex];
    const updatedStore = {
      ...storeToUpdate,
      [columnId]: value,
    };
    const updatedStoreList = storeList.map((store, index) =>
      index === rowIndex ? updatedStore : store,
    );
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: updatedStoreList,
      },
    };
    try {
      const response = await updateStoreById(id, transformedData);
      if (response.success) {
        toaster.success("店铺管理列表更新成功");
      } else {
        toaster.error(response.message || "店铺管理列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleDelete = async (store: ListStore) => {
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: storeList.filter(({ id: storeId }) => storeId !== store.id),
      },
    };
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除店铺 <b>{store.name}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await updateStoreById(id, transformedData);
          if (response.success) {
            toaster.success("店铺删除成功");
          } else {
            toaster.error(response.message || "店铺删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  return [
    columnHelper.accessor("name", {
      header: "店铺名",
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.name}
          table={table}
          updateField={handleUpdateStore}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("reseller", {
      header: "经销商",
      size: 480,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="reseller"
          editorProps={{
            options: resellers,
            searchAble: true,
            classNames: "h-[35px] text-sm",
          }}
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.reseller}
          table={table}
          updateField={handleUpdateStore}
          value={row.original.reseller}
        />
      ),
    }),
    columnHelper.accessor("outboundType", {
      header: "销售类型",
      size: 120,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="outboundType"
          editorProps={{
            options: [
              { label: "零售", value: "RETAIL" },
              { label: "批发", value: "WHOLESALE" },
            ],
            classNames: "h-[35px] text-sm",
            searchAble: false,
          }}
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.outboundType}
          table={table}
          updateField={handleUpdateStore}
          value={row.original.outboundType}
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
              const actions: TableAction<ListStore>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  className: "text-error/70! hover:bg-error/5!",
                  permissions: [permissions.wdt.delete],
                  handler: (store) => handleDelete(store),
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { updateWarehouseById } from "@/app/(admin)/partner-profile/user-mgt/action";
import type { UpdateFieldDto } from "@/components/data-table";
import type { Warehouse } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { wdtWarehouseEditSchema } from "./schema";

import type { WdtWarehouseEditSchemaType } from "./schema";

export interface ListWarehouse extends Warehouse {
  id: string;
}
interface HookProp {
  warehouseList: ListWarehouse[];
  id: string;
}
const useHook = ({ warehouseList, id }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListWarehouse>();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const { control, handleSubmit, setError, reset } =
    useForm<WdtWarehouseEditSchemaType>({
      resolver: zodResolver(wdtWarehouseEditSchema),
      defaultValues: {
        type: "",
        name: "",
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof WdtWarehouseEditSchemaType, { message: value });
    });
  };

  const handleCreateWarehouse = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: [...warehouseList, { ...data }],
      },
    };
    const response = await updateWarehouseById(id, transformedData);
    if (response.success) {
      toaster.success("仓库管理列表创建成功");
      setShowCreateModal(false);
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "仓库管理列表创建失败");
    }
    setIsLoading(false);
  });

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
      if (response.success) {
      } else {
        toaster.error(response.message || "仓库管理列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (warehouseId?: ListWarehouse["id"]) => {
    if (warehouseId) {
      setToBeDelete(warehouseList.find(({ id: cid }) => cid === warehouseId));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          warehouse: warehouseList.filter(
            ({ id: warehouseId }) => warehouseId !== toBeDelete.id,
          ),
        },
      };
      try {
        const response = await updateWarehouseById(id, transformedData);
        if (response.success) {
          toaster.success("仓库删除成功");
          showDeleteConfirmation();
        } else {
          toaster.error(response.message || "仓库删除失败");
        }
      } catch (error) {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    handleUpdateWarehouse,
    handleDelete,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    warehouseList,
    handleCreateWarehouse,
    control,
    showCreateModal,
    setShowCreateModal,
  };
};
const [useEditPortalWarehouseList, EditPortalWarehouseListProvider] =
  createHookedContext(useHook);

export { EditPortalWarehouseListProvider, useEditPortalWarehouseList };

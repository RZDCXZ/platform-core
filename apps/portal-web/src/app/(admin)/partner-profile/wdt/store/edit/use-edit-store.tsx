"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { updateStoreById } from "@/app/(admin)/partner-profile/user-mgt/action";
import type { UpdateFieldDto } from "@/components/data-table";
import type { Store } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { wdtStoreEditSchema } from "./schema";

import type { WdtStoreEditSchemaType } from "./schema";

export interface ListStore extends Store {
  id: string;
}
export interface Reseller {
  value: string;
  label: string;
}
interface HookProp {
  storeList: ListStore[];
  resellers: Reseller[];
  id: string;
}

const useHook = ({ storeList, resellers, id }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListStore>();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const { control, handleSubmit, setError, reset } =
    useForm<WdtStoreEditSchemaType>({
      resolver: zodResolver(wdtStoreEditSchema),
      defaultValues: {
        name: "",
        reseller: "",
        outboundType: "",
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof WdtStoreEditSchemaType, { message: value });
    });
  };

  const handleCreateStore = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: [...storeList, { ...data }],
      },
    };
    const response = await updateStoreById(id, transformedData);
    if (response.success) {
      toaster.success("店铺管理列表创建成功");
      setShowCreateModal(false);
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "店铺管理列表创建失败");
    }
    setIsLoading(false);
  });

  const handleUpdateStore = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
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
      } else {
        toaster.error(response.message || "店铺管理列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (storeId?: ListStore["id"]) => {
    if (storeId) {
      setToBeDelete(storeList.find(({ id: cid }) => cid === storeId));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          store: storeList.filter(
            ({ id: storeId }) => storeId !== toBeDelete.id,
          ),
        },
      };
      try {
        const response = await updateStoreById(id, transformedData);
        if (response.success) {
          toaster.success("店铺删除成功");
          showDeleteConfirmation();
        } else {
          toaster.error(response.message || "店铺删除失败");
        }
      } catch (error) {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    handleUpdateStore,
    handleDelete,
    showDeleteConfirmation,
    showCreateModal,
    setShowCreateModal,
    toBeDelete,
    isLoading,
    storeList,
    handleCreateStore,
    control,
    resellers,
  };
};
const [useEditPortalStoreList, EditPortalStoreListProvider] =
  createHookedContext(useHook);

export { EditPortalStoreListProvider, useEditPortalStoreList };

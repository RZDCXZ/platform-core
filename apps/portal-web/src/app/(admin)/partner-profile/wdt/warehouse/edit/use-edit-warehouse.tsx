"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import type { Warehouse } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { makeErrorSequence } from "@/lib/error";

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
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListWarehouse>();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const form = useForm<WdtWarehouseEditSchemaType>({
    resolver: zodResolver(wdtWarehouseEditSchema),
    defaultValues: {
      type: "",
      name: "",
    },
  });

  const { handleSubmit, setError, reset } = form;

  const setErrors = makeErrorSequence(setError);

  const showDeleteConfirmation = (warehouseId?: ListWarehouse["id"]) => {
    if (warehouseId) {
      setToBeDelete(warehouseList.find(({ id: cid }) => cid === warehouseId));
    } else {
      setToBeDelete(undefined);
    }
  };

  return {
    id,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    warehouseList,
    form,
    showCreateModal,
    setShowCreateModal,
    setIsLoading,
    handleSubmit,
    setErrors,
    reset,
  };
};
const [useEditPortalWarehouseList, EditPortalWarehouseListProvider] =
  createHookedContext(useHook);

export { EditPortalWarehouseListProvider, useEditPortalWarehouseList };

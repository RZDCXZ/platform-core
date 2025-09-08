"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { useAuthContext } from "@/contexts/auth";
import type { Store } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { makeErrorSequence } from "@/lib/error";
import { checkPermission, permissions } from "@/lib/route";

import { wdtStoreEditSchema, WdtStoreEditSchemaType } from "./schema";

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
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListStore>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.wdt.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.wdt.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
  }, [user?.permissions]);
  const form = useForm<WdtStoreEditSchemaType>({
    resolver: zodResolver(wdtStoreEditSchema),
    defaultValues: {
      name: "",
      reseller: "",
      outboundType: "",
    },
  });

  const { handleSubmit, setError, reset } = form;

  const setErrors = makeErrorSequence(setError);

  const showDeleteConfirmation = (storeId?: ListStore["id"]) => {
    if (storeId) {
      setToBeDelete(storeList.find(({ id: cid }) => cid === storeId));
    } else {
      setToBeDelete(undefined);
    }
  };

  return {
    id,
    showDeleteConfirmation,
    showCreateModal,
    setShowCreateModal,
    toBeDelete,
    isLoading,
    storeList,
    form,
    resellers,
    setIsLoading,
    handleSubmit,
    setErrors,
    reset,
    canEdit,
    canDelete
  };
};
const [useStore, StoreProvider] =
  createHookedContext(useHook);

export { StoreProvider, useStore };


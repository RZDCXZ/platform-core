"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import type { Store } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { makeErrorSequence } from "@/lib/error";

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
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListStore>();

  const [showCreateModal, setShowCreateModal] = useState(false);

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
  };
};
const [useEditPortalStoreList, EditPortalStoreListProvider] =
  createHookedContext(useHook);

export { EditPortalStoreListProvider, useEditPortalStoreList };

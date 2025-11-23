"use client";

import { useEffect, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import type { Store } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { checkPermission, permissions } from "@/lib/route";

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
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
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

  return {
    id,
    storeList,
    resellers,
    canEdit,
    canDelete,
  };
};

const [useStore, StoreProvider] = createHookedContext(useHook);

export { StoreProvider, useStore };

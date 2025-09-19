"use client";

import { useEffect, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import type { Warehouse } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { checkPermission, permissions } from "@/lib/route";

export interface ListWarehouse extends Warehouse {
  id: string;
}
interface HookProp {
  warehouseList: ListWarehouse[];
  id: string;
}
const useHook = ({ warehouseList, id }: HookProp) => {
  const [toBeDelete, setToBeDelete] = useState<ListWarehouse>();
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);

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
    warehouseList,
    showCreateModal,
    setShowCreateModal,
    canEdit,
    canDelete,
  };
};
const [useWdtWarehouse, WdtWarehouseListProvider] =
  createHookedContext(useHook);

export { WdtWarehouseListProvider, useWdtWarehouse };

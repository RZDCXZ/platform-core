"use client";

import { useEffect, useState } from "react";

import { upsertAppList } from "@/app/(admin)/portal-website-config/action";
import type { UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { PortalApp } from "@/features/portal-website-config";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

interface HookProp {
  appList: PortalApp[];
}

const useHook = ({ appList }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<PortalApp>();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [appInfo, setAppInfo] = useState<PortalApp>();
  const [showInListModal, setShowInListModal] = useState(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);

  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const requiredPermissions = [permissions.portalWebsiteConfig.edit];
    const userRoles = user?.permissions ?? [];
    const hasPermission = checkPermission({
      requiredPermissions,
      userPermissions: userRoles,
    });
    setCanEdit(hasPermission);
  }, [user]);

  const handleUpdateField = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const newAppList = [...appList];
    const row = newAppList[rowIndex];
    const column = columnId as keyof PortalApp;
    const newRow = {
      ...row,
      [column]: value,
    };
    newAppList[rowIndex] = newRow;
    await handleUpsertAppList(newAppList);
  };

  const handleReorderField = async (data: PortalApp[]) => {
    await handleUpsertAppList(data);
  };

  const handleUpsertAppList = async (newAppList: PortalApp[]) => {
    setIsLoading(true);
    try {
      const response = await upsertAppList(newAppList);
      if (!response.success) {
        toaster.error(response.message || "portal App 列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (id?: PortalApp["appId"]) => {
    if (id) {
      setToBeDelete(appList.find(({ appId }) => appId === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  const showAppInfo = (app: PortalApp) => {
    setAppInfo(app);
    setShowInListModal(true);
  };
  const handleShowInList = async () => {
    if (appInfo) {
      await handleUpdateField({
        rowIndex: appList.findIndex((a) => a.appId === appInfo.appId),
        columnId: "showInList",
        value: !appInfo.showInList,
      });
      setShowInListModal(false);
      setAppInfo(undefined);
    }
  };
  return {
    handleUpdateField,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    appList,
    showCreateModal,
    setShowCreateModal,
    handleReorderField,
    showInListModal,
    setShowInListModal,
    appInfo,
    showAppInfo,
    handleShowInList,
    canEdit,
  };
};

const [useEditPortalAppList, EditPortalAppListProvider] =
  createHookedContext(useHook);

export { EditPortalAppListProvider, useEditPortalAppList };

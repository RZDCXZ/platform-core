"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { upsertAppList } from "@/app/(admin)/portal-website-config/action";
import type { UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { PortalApp } from "@/features/portal-website-config";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import { portalAppEditSchema } from "./schema";

import type { PortalAppEditSchemaType } from "./schema";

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

  const form = useForm<PortalAppEditSchemaType>({
    resolver: zodResolver(portalAppEditSchema),
    defaultValues: {
      icon: "",
      name: "",
      notes: "",
      appId: "",
      runParams: "",
      appPermId: "",
      showInList: "true",
    },
  });

  const { handleSubmit, setError } = form;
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
  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof PortalAppEditSchemaType, { message: value });
    });
  };

  const handleCreatePortalApp = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertAppList([
      {
        ...data,
        showInList: data.showInList === "true",
      },
      ...appList,
    ]);
    if (response.success) {
      toaster.success("portal App 创建成功");
      setShowCreateModal(false);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal App 列表创建失败");
    }
    form.reset();
    setIsLoading(false);
  });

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

  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      const newList = appList.filter(({ appId }) => appId !== toBeDelete.appId);
      try {
        const response = await upsertAppList(newList);
        if (response.success) {
          toaster.success("portal App 删除成功");
          showDeleteConfirmation();
        } else {
          toaster.error(response.message || "portal App 删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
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
    handleDelete,
    showDeleteConfirmation,
    toBeDelete,
    isLoading,
    appList,
    handleCreatePortalApp,
    form,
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

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { upsertAppList } from "@/app/(admin)/portal-website-config/action";
import type { PortalApp } from "@/features/portal-website-config";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { portalAppEditSchema } from "./schema";

import type { PortalAppEditSchemaType } from "./schema";
import type { UpdateFieldDto } from "@repo/ui/data-table";

interface HookProp {
  appList: PortalApp[];
}

const useHook = ({ appList }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<PortalApp>();
  const deleteConfirmationRef = useRef<HTMLDialogElement | null>(null);
  const createRef = useRef<HTMLDialogElement | null>(null);

  const { control, handleSubmit, setError } = useForm<PortalAppEditSchemaType>({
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
      createRef.current?.close();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal App 列表创建失败");
    }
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
      if (response.success) {
      } else {
        toaster.error(response.message || "portal App 列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (id: PortalApp["appId"]) => {
    deleteConfirmationRef.current?.showModal();
    setToBeDelete(appList.find(({ appId }) => appId === id));
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      const newList = appList.filter(({ appId }) => appId !== toBeDelete.appId);
      try {
        const response = await upsertAppList(newList);
        if (response.success) {
          toaster.success("portal App 删除成功");
        } else {
          toaster.error(response.message || "portal App 删除失败");
        }
      } catch (error) {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    handleUpdateField,
    handleDelete,
    showDeleteConfirmation,
    deleteConfirmationRef,
    toBeDelete,
    isLoading,
    appList,
    handleCreatePortalApp,
    control,
    createRef,
    handleReorderField,
  };
};

const [useEditPortalAppList, EditPortalAppListProvider] =
  createHookedContext(useHook);

export { EditPortalAppListProvider, useEditPortalAppList };

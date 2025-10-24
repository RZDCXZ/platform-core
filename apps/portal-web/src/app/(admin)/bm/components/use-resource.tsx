"use client";

import { useState } from "react";

import { createMaterialResourceAction, deleteMaterialResourceAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import type { UploadFile } from "@/components/file-upload";
import type { MaterialResource } from "@/features/material";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

const useHook = () => {
  const { currentMaterial, setCurrentMaterial } = useMaterial();
  const toaster = useToast();
  const [resourceLoading, setResourceLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<MaterialResource>();
  const [currentResource, setCurrentResource] =
    useState<MaterialResource | undefined>(undefined);

  // 从上传的文件直接创建资源
  const handleCreateResourceFromFile = async (file: UploadFile) => {
    if (!currentMaterial) return;
    setResourceLoading(true);
    try {
      // 从文件信息中提取文件名
      const fileName = file.nameWithoutExtension || file.name?.split(".")[0] || "未命名文件";
      const response = await createMaterialResourceAction(currentMaterial.id, {
        url: file.url,
        name: fileName,
      });
      if (response.success) {
        toaster.success("资源创建成功");
        setCurrentMaterial((pre) => ({
          ...pre!,
          resources: [...pre!.resources, response.data!],
        }));
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          toaster.error(`${key}: ${value}`);
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    } catch (error) {
      toaster.error("创建资源时发生错误");
    } finally {
      setResourceLoading(false);
    }
  };
  const handleDeleteResource = async () => {
    if (!currentResource?.id || !currentMaterial?.id) return;
    setResourceLoading(true);
    try {
      const response = await deleteMaterialResourceAction(
        currentMaterial.id, currentResource.id);
      if (response.success) {
        toaster.success("资源删除成功");
        setCurrentMaterial((pre) => ({
          ...pre!,
          resources: pre!.resources.filter((t) => t.id !== currentResource.id),
        }));
        showDeleteConfirm();
      } else {
        toaster.error(response.message || "资源删除失败");
      }
    } catch {
      toaster.error("删除失败，请重试");
    } finally {
      setResourceLoading(false);
    }
  };
  const showDeleteConfirm = (resource?: MaterialResource) => {
    if (resource) {
      setToBeDelete(resource);
      setCurrentResource(resource);
    } else {
      setToBeDelete(undefined);
      setCurrentResource(undefined);
    }
  };
  return {
    resourceLoading,
    toBeDelete,
    currentResource,
    setCurrentResource,
    handleCreateResourceFromFile,
    handleDeleteResource,
    showDeleteConfirm,
  };
};

const [useResource, ResourceProvider] = createHookedContext(useHook);
export { ResourceProvider, useResource };

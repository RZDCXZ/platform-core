"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  updateBomAction,
  addMaterialBomItemAction,
} from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import { createBomSchema, CreateBomSchemaType } from "@/app/(admin)/bm/schema";
import { type BomItem } from "@/features/material";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

const useHook = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { currentMaterial, setCurrentMaterial } = useMaterial();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const toaster = useToast();

  const boms = currentMaterial?.bom || [];

  const handleUpdateBom = async (
    bomItem: BomItem,
    columnId: string,
    value: unknown,
  ) => {
    if (!toaster || !currentMaterial) return;
    try {
      const response = await updateBomAction(
        currentMaterial.id,
        bomItem.material.id,
        { [columnId]: value },
        true,
      );
      if (response) {
        toaster.success("子物料更新成功");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    }
  };

  const createForm = useForm<CreateBomSchemaType>({
    resolver: zodResolver(createBomSchema),
    defaultValues: {
      materialId: "",
      quantity: undefined,
    },
  });

  const { handleSubmit: handleSubmitCreate, reset: resetCreate } = createForm;

  const handleCreateBom = handleSubmitCreate(async (data) => {
    if (!currentMaterial) return;
    setIsLoading(true);
    try {
      const response = await addMaterialBomItemAction(currentMaterial.id, data);
      if (response.success && response.data) {
        toaster.success("子物料添加成功");
        resetCreate();
        setShowCreateModal(false);

        if (currentMaterial && response.data) {
          setCurrentMaterial({
            ...currentMaterial,
            bom: [...(currentMaterial.bom || []), response.data],
          });
        }
      } else {
        toaster.error(response.message || "子物料添加失败");
      }
    } catch (error) {
      toaster.error("创建失败，请重试");
    }
    setIsLoading(false);
  });

  return {
    currentMaterial,
    boms,
    handleUpdateBom,
    isLoading,
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateBom,
  };
};

const [useBom, BomProvider] = createHookedContext(useHook);
export { BomProvider, useBom };

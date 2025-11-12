"use client";

import { useState } from "react";

import {
  updateBomAction,
} from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import { type BomItem } from "@/features/material";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

const useHook = () => {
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
  return {
    currentMaterial,
    boms,
    handleUpdateBom,
    showCreateModal,
    setShowCreateModal,
    setCurrentMaterial
  };
};

const [useBom, BomProvider] = createHookedContext(useHook);
export { BomProvider, useBom };

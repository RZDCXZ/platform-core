"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState, useCallback } from "react";

import {
  addMaterialBomItemAction,
  deleteMaterialBomItemAction,
  updateMaterialAction,
} from "@/app/(admin)/bm/action";
import {
  buildChildToParentsMap,
  getFilteredBomOptionsUtil,
} from "@/app/(admin)/bm/bom-utils";
import { materialSearchSchema } from "@/app/(admin)/bm/schema";
import { type UpdateFieldDto } from "@/components/data-table";
import type { Material } from "@/features/material";
import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  materials: Material[];
  suppliers?: Supplier[];
  archived?: boolean;
  boms?: Material[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  materials,
  suppliers = [],
  archived = false,
  boms = [],
}: HookProp) => {
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get("tab") || "base-info";
  const toaster = useToast();
  const [openDrawer, setOpenDrawer] = useState<"bom" | "resource" | false>(
    false,
  );
  const [currentMaterial, setCurrentMaterial] = useState<Material | undefined>(
    undefined,
  );
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  const searchList = useSearchList({
    schema: materialSearchSchema,
    defaultValues: {
      name_like: "",
      code: "",
      type: "",
      supplierId: "",
    },
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const supplierOptions = useMemo(
    () =>
      suppliers.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [suppliers],
  );

  const bomOptions = useMemo(
    () =>
      boms.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [boms],
  );

  // 预构建 id -> material 的映射，便于快速查找
  const materialMap = useMemo(
    () => new Map(materials.map((m) => [m.id, m])),
    [materials],
  );

  // 使用抽离的工具函数构建 childToParents 映射
  const childToParents = useMemo(
    () => buildChildToParentsMap(materials),
    [materials],
  );

  // 使用 useCallback 包装 getFilteredBomOptions
  const getFilteredBomOptions = useCallback(
    (materialId: string, currentBomList?: Material["bom"]) => {
      return getFilteredBomOptionsUtil(
        materialId,
        currentBomList,
        bomOptions,
        materialMap,
        childToParents,
      );
    },
    [bomOptions, materialMap, childToParents],
  );

  const handleUpdateMaterial = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const material = materials[rowIndex];
    try {
      const updatePayload =
        (columnId === "texture" || columnId === "color") && value === ""
          ? { [columnId]: null }
          : { [columnId]: value };
      const response = await updateMaterialAction(material.id, updatePayload);
      if (response.success) {
        toaster.success("物料更新成功");
      } else {
        toaster.error(response.message || "物料更新失败，请重试");
      }
    } catch (error) {
      toaster.error("物料更新失败，请重试");
    }
  };

  // 处理BOM更新
  const handleUpdateBom = async ({ rowIndex, value }: UpdateFieldDto) => {
    const material = materials[rowIndex];
    if (!material) return;

    try {
      const bomIds = Array.isArray(value) ? (value as string[]) : [];
      const currentItems = material.bom || [];
      const currentValues = new Set(
        currentItems.map((item) => item.material.id),
      );
      const next = new Set(bomIds);

      const added = bomIds.filter((id) => !currentValues.has(id));
      const removed = currentItems.filter(
        (item) => !next.has(item.material.id),
      );

      // 添加新的子物料
      if (added.length > 0) {
        await Promise.all(
          added.map((bomMaterialId) =>
            addMaterialBomItemAction(material.id, {
              materialId: bomMaterialId,
              quantity: 1,
            }),
          ),
        );
      }

      // 删除旧的子物料
      if (removed.length > 0) {
        await Promise.all(
          removed.map((bomItem) =>
            deleteMaterialBomItemAction(material.id, bomItem.material.id),
          ),
        );
      }

      toaster.success("物料更新成功");
    } catch (error) {
      toaster.error("物料更新失败，请重试");
    }
  };

  return {
    ...searchList,
    total,
    materials,
    currentTab,
    handleUpdateMaterial,
    openDrawer,
    setOpenDrawer,
    currentMaterial,
    setCurrentMaterial,
    supplierOptions,
    archived,
    bomOptions,
    boms,
    getFilteredBomOptions,
    handleUpdateBom,
    createDialogOpen,
    setCreateDialogOpen,
    importDialogOpen,
    setImportDialogOpen,
  };
};

const [useMaterial, MaterialProvider] = createHookedContext(useHook);
export { MaterialProvider, useMaterial };

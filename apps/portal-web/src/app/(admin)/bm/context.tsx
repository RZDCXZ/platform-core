"use client";

import { map } from "lodash";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import {
  addMaterialBomItemAction,
  deleteMaterialBomItemAction,
  updateMaterialAction,
} from "@/app/(admin)/bm/action";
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
  const [isLoading, setIsLoading] = useState(false);
  const [openDrawer, setOpenDrawer] = useState<"bom" | "resource" | false>(
    false,
  );
  const [currentMaterial, setCurrentMaterial] = useState<Material | undefined>(
    undefined,
  );
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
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

  // 预构建 childId -> Set<parentId> 映射，便于高效向上查找祖先
  const childToParents = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const m of materials) {
      const bomList = m.bom || [];
      for (const b of bomList) {
        const childId = b.material.id;
        if (!map.has(childId)) map.set(childId, new Set());
        map.get(childId)!.add(m.id);
      }
    }
    return map;
  }, [materials]);

  // 递归检查物料是否在指定物料的所有子物料中（包括子子物料）
  const isMaterialInBomTree = (
    targetMaterialId: string,
    bomList: Material["bom"],
    visited = new Set<string>(),
  ): boolean => {
    if (!bomList || bomList.length === 0) return false;

    for (const bomItem of bomList) {
      const id = bomItem.material.id;
      if (visited.has(id)) continue;
      visited.add(id);
      if (id === targetMaterialId) return true;
      if (bomItem.material.bom && bomItem.material.bom.length > 0) {
        // 传递新的visited集合，避免共享状态
        if (
          isMaterialInBomTree(
            targetMaterialId,
            bomItem.material.bom,
            new Set(visited),
          )
        ) {
          return true;
        }
      }
    }
    return false;
  };

  // 获取过滤后的BOM选项，排除当前物料、已存在的BOM和会造成循环依赖的物料
  // 获取某物料的所有祖先id（向上遍历，查找所有包含该物料为子项的物料）
  const getAllAncestors = (startId: string) => {
    const ancestors = new Set<string>();
    const stack: string[] = [startId];
    while (stack.length) {
      const cur = stack.pop()!;
      const parents = childToParents.get(cur);
      if (!parents) continue;
      for (const p of Array.from(parents)) {
        if (p === startId) continue; // 不把自身算作祖先
        if (!ancestors.has(p)) {
          ancestors.add(p);
          stack.push(p);
        }
      }
    }
    return ancestors;
  };

  const getFilteredBomOptions = (
    materialId: string,
    currentBomList?: Material["bom"],
  ) => {
    const currentIds = new Set(map(currentBomList || [], "material.id"));
    // 计算当前物料的所有祖先，避免把祖先作为子物料选择（比如 b 是 c 的父，c 是 棉花 的父，那么 棉花 的子不应选择 b）
    const ancestorsOfCurrent = getAllAncestors(materialId);

    return bomOptions.filter((item) => {
      if (item.value === materialId) return false; // 排除自身
      if (currentIds.has(item.value)) return false; // 排除已选子物料
      if (ancestorsOfCurrent.has(item.value)) return false; // 排除祖先，避免形成祖先被选为子

      const targetMaterial = materialMap.get(item.value);
      if (targetMaterial?.bom?.length) {
        const isInBomTree = isMaterialInBomTree(materialId, targetMaterial.bom);
        if (isInBomTree) {
          return false; // 避免循环依赖和选择祖先物料
        }
      }
      return true;
    });
  };

  const handleUpdateMaterial = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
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
    } finally {
      setIsLoading(false);
    }
  };

  // 处理BOM更新
  const handleUpdateBom = async ({ rowIndex, value }: UpdateFieldDto) => {
    const material = materials[rowIndex];
    if (!material) return;

    setIsLoading(true);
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
    } finally {
      setIsLoading(false);
    }
  };

  return {
    ...searchList,
    total,
    materials,
    currentTab,
    handleUpdateMaterial,
    isLoading,
    setIsLoading,
    openDrawer,
    setOpenDrawer,
    currentMaterial,
    setCurrentMaterial,
    archiveModalOpen,
    setArchiveModalOpen,
    restoreModalOpen,
    setRestoreModalOpen,
    supplierOptions,
    deleteModalOpen,
    setDeleteModalOpen,
    archived,
    bomOptions,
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

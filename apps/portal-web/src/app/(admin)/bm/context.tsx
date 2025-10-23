"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { updateMaterialAction } from "@/app/(admin)/bm/action";
import { type UpdateFieldDto } from "@/components/data-table";
import type { Material } from "@/features/material";
import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

interface HookProps {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  materials: Material[];
  suppliers?: Supplier[];
  archived?: boolean;
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  materials,
  suppliers = [],
  archived = false,
}: HookProps) => {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "base-info";
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [openDrawer, setOpenDrawer] = useState<"bom" | "resource" | false>(
    false,
  );
  const [currentMaterial, setCurrentMaterial] = useState<Material | undefined>(
    undefined,
  );
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const searchList = useSearchList({
    defaultValues: {
      name_like: "",
      code: "",
      type: [],
      supplierId: [],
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

  const handleUpdateMaterial = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const material = materials[rowIndex];
    try {
      const updatePayload =
        columnId === "texture" && value === ""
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

  return {
    ...searchList,
    total,
    materials,
    currentTab,
    handleUpdateMaterial,
    isLoading,
    openDrawer,
    setOpenDrawer,
    currentMaterial,
    setCurrentMaterial,
    archiveModalOpen,
    setArchiveModalOpen,
    supplierOptions,
    deleteModalOpen,
    setDeleteModalOpen,
    archived,
  };
};

const [useMaterial, MaterialProvider] = createHookedContext(useHook);
export { MaterialProvider, useMaterial };

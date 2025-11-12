"use client";

import { useCallback, useState } from "react";

import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { listSuppliersAction, updateSupplierAction } from "./action";

interface SupplierContextValue {
  suppliers: Supplier[];
  loading: boolean;
  refresh: () => Promise<void>;
  handleUpdateSupplier: (
    id: string,
    columnId: string,
    value: unknown,
  ) => Promise<void>;
  showCreateModal: boolean;
  setShowCreateModal: (show: boolean) => void;
}

const useHook = (): SupplierContextValue => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const toaster = useToast();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listSuppliersAction({ sort: "-createAt" });
      if (result.success && result.data) {
        setSuppliers(result.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUpdateSupplier = async (
    id: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const response = await updateSupplierAction(
        id,
        {
          [columnId]: value,
        },
        false,
      ); // 不revalidatePath，避免删除后弹窗消失，关闭弹窗的时候才刷新数据
      if (response.success) {
        toaster.success("供应商列表更新成功");
      } else if (response.errors) {
        const errorMessages = Object.values(response.errors);
        const errorMessage = errorMessages[0] || "供应商列表更新失败";
        toaster.error(errorMessage);
      } else {
        toaster.error(response.message || "供应商列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return {
    suppliers,
    loading,
    refresh,
    handleUpdateSupplier,
    showCreateModal,
    setShowCreateModal,
  };
};

const [useSupplier, SupplierProvider] = createHookedContext(useHook);
export { SupplierProvider, useSupplier };

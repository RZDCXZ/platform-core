"use client";

import { useCallback, useState } from "react";

import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import {
  deleteSupplierAction,
  listSuppliersAction,
  updateSupplierAction,
} from "./action";

interface SupplierContextValue {
  suppliers: Supplier[];
  loading: boolean;
  refresh: () => Promise<void>;
  toBeDeleteSupplier?: Supplier;
  setToBeDeleteSupplier: (supplier?: Supplier) => void;
  showDeleteConfirm: (supplier?: Supplier) => void;
  handleDelete: () => Promise<void>;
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
  const [toBeDeleteSupplier, setToBeDeleteSupplier] = useState<
    Supplier | undefined
  >();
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

  const showDeleteConfirm = (supplier?: Supplier) => {
    setToBeDeleteSupplier(supplier);
  };

  const handleDelete = useCallback(async () => {
    if (!toaster || !toBeDeleteSupplier) return;
    try {
      const res = await deleteSupplierAction(toBeDeleteSupplier.id, false); // 不revalidatePath，避免删除后弹窗消失，关闭弹窗的时候才刷新数据
      if (res.success) {
        toaster.success("供应商删除成功");
        setToBeDeleteSupplier(undefined);
        await refresh();
      } else {
        toaster.error(res.message || "供应商删除失败");
      }
    } catch {
      toaster.error("删除失败，请重试");
    }
  }, [refresh, toBeDeleteSupplier, toaster]);

  const handleUpdateSupplier = async (
    id: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const response = await updateSupplierAction(id, {
        [columnId]: value,
      }, false); // 不revalidatePath，避免删除后弹窗消失，关闭弹窗的时候才刷新数据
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
    toBeDeleteSupplier,
    setToBeDeleteSupplier,
    showDeleteConfirm,
    handleDelete,
    handleUpdateSupplier,
    showCreateModal,
    setShowCreateModal,
  };
};

const [useSupplier, SupplierProvider] = createHookedContext(useHook);
export { SupplierProvider, useSupplier };

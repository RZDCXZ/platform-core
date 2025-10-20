"use client";

import { useCallback, useState } from "react";

import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { deleteSupplierAction, listSuppliersAction } from "./action";

interface SupplierContextValue {
  suppliers: Supplier[];
  loading: boolean;
  refresh: () => Promise<void>;
  toBeDeleteSupplier?: Supplier;
  setToBeDeleteSupplier: (supplier?: Supplier) => void;
  showDeleteConfirm: (supplier?: Supplier) => void;
  handleDelete: () => Promise<void>;
}

const useHook = (): SupplierContextValue => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [toBeDeleteSupplier, setToBeDeleteSupplier] = useState<
    Supplier | undefined
  >();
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
      const res = await deleteSupplierAction(toBeDeleteSupplier.id);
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

  return {
    suppliers,
    loading,
    refresh,
    toBeDeleteSupplier,
    setToBeDeleteSupplier,
    showDeleteConfirm,
    handleDelete,
  };
};

const [useSupplier, SupplierProvider] = createHookedContext(useHook);
export { SupplierProvider, useSupplier };

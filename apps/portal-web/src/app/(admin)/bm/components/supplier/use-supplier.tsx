"use client";

import { useCallback, useState } from "react";

import type { Supplier } from "@/features/supplier";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { listSuppliersAction } from "./action";

interface SupplierContextValue {
  suppliers: Supplier[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const useHook = (): SupplierContextValue => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);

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

  return { suppliers, loading, refresh };
};

const [useSupplier, SupplierProvider] = createHookedContext(useHook);
export { SupplierProvider, useSupplier };

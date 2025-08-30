"use client";

import { useEffect, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import { type Product } from "@/features/product/types.ts";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list.tsx";
import { checkPermission, permissions } from "@/lib/route";

import { searchProductSchema } from "./schema.ts";

import type {
  SearchProductSchemaType,
} from "./schema.ts";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  products: Product[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  products = [],
}: HookProp) => {

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<Product>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const searchList = useSearchList<SearchProductSchemaType>({
    defaultValues: {
      id: "",
      name: "",
      sku: "",
      model: "",
      barcode: "",
    },
    schema: searchProductSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const {
    state: { user },
  } = useAuthContext();

  useEffect(() => {
    const deletePermission = checkPermission({
      requiredPermissions: [permissions.dsppm.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
    const editPermission = checkPermission({
      requiredPermissions: [permissions.dsppm.edit],
      userPermissions: user?.permissions || [],
    });
    setCanEdit(editPermission);
  }, [user?.permissions]);
  const showDeleteConfirm = (id?: Product["id"]) => {
    if (id) {
      setToBeDelete(products.find(({ id: pid }) => pid === id));
    } else {
      setToBeDelete(undefined);
    }
  };
  return {
    ...searchList,
    pageIndex,
    pageSize,
    sorting,
    total,
    products,
    showCreateModal,
    setShowCreateModal,
    canDelete,
    toBeDelete,
    showDeleteConfirm,
    canEdit,
    setToBeDelete,
  };
};

const [useProduct, ProductProvider] = createHookedContext(useHook);
export { ProductProvider, useProduct };

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState, UpdateFieldDto } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import { type Product } from "@/features/product/types.ts";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";

import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
} from "./action";
import { createProductSchema, searchProductSchema } from "./schema.ts";

import type {
  CreateProductSchemaType,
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<Product>();
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);

  const filterForm = useForm<SearchProductSchemaType>({
    resolver: zodResolver(searchProductSchema),
    defaultValues: {
      id: "",
      name: "",
      sku: "",
      model: "",
      barcode: "",
    },
  });

  const { handleSubmit, reset, getValues, setValue } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchProductSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  const handleUpdateProduct = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const product = products[rowIndex];
    try {
      const response = await updateProductAction(product.id, {
        [columnId]: value,
      });
      if (response.success) {
      } else {
        toaster.error(response.message || "产品列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const createForm = useForm<CreateProductSchemaType>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      sku: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateProduct = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createProductAction(data);
    if (response.success) {
      toaster.success("产品创建成功");
      resetCreate();
      reset();
      setShowCreateModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreateProductSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "产品创建失败");
    }
    setIsLoading(false);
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

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteProductAction(toBeDelete.id);
        if (response.success) {
          toaster.success("产品删除成功");
          setToBeDelete(undefined);
        } else {
          toaster.error(response.message || "产品删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    pageIndex,
    pageSize,
    sorting,
    total,
    filterForm,
    handleSearch,
    reset,
    products,
    handleSortChange,
    handlePageChange,
    handleUpdateProduct,
    createForm,
    handleCreateProduct,
    showCreateModal,
    setShowCreateModal,
    isLoading,
    canDelete,
    toBeDelete,
    showDeleteConfirm,
    handleDelete,
    canEdit,
  };
};

const [useProduct, ProductProvider] = createHookedContext(useHook);
export { ProductProvider, useProduct };

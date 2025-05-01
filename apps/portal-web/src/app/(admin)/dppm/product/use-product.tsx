"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { SortingState, UpdateFieldDto } from "@repo/ui/data-table";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

import { useAuthContext } from "@/contexts/auth";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { checkPermission, permissions } from "@/lib/route";
import type {
  CreateProductSchemaType,
  SearchProductSchemaType,
} from "./schema.ts";
import { createProductSchema, searchProductSchema } from "./schema.ts";

import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
} from "./action";
import { Product } from "@/features/product/types.ts";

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
  console.log(products);
  const router = useRouter();
  const searchParams = useSearchParams();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const createRef = useRef<HTMLDialogElement>(null);
  const deleteConfirmRef = useRef<HTMLDialogElement | null>(null);
  const [toBeDelete, setToBeDelete] = useState<Product>();
  const [canDelete, setCanDelete] = useState<boolean>(false);

  const {
    control: filterControl,
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<SearchProductSchemaType>({
    resolver: zodResolver(searchProductSchema),
    defaultValues: {
      id: "",
      name: "",
      sku: "",
      model: "",
      barcode: "",
    },
  });

  useEffect(() => {
    parseAndSetFormValues<SearchProductSchemaType>(
      searchParams,
      setValue,
      watch,
    );
  }, [searchParams, setValue, watch]);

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
      ...watch(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...watch(),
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
        toaster.success("产品列表已更新");
      } else {
        toaster.error(response.message || "产品列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const {
    control: createControl,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = useForm<CreateProductSchemaType>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      sku: "",
    },
  });

  const handleCreateProduct = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createProductAction(data);
    if (response.success) {
      toaster.success("产品创建成功");
      resetCreate();
      reset();
      createRef.current?.close();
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
      requiredPermissions: [permissions.dppm.delete],
      userPermissions: user?.permissions || [],
    });
    setCanDelete(deletePermission);
  }, [user?.permissions]);

  const showDeleteConfirm = (id: Product["id"]) => {
    deleteConfirmRef.current?.showModal();
    setToBeDelete(products.find(({ id: pid }) => pid === id));
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteProductAction(toBeDelete.id);
        if (response.success) {
          toaster.success("产品删除成功");
        } else {
          toaster.error(response.message || "产品删除失败");
        }
      } catch (error) {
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
    filterControl,
    handleSearch,
    reset,
    products,
    handleSortChange,
    handlePageChange,
    handleUpdateProduct,
    createControl,
    handleCreateProduct,
    createRef,
    isLoading,
    deleteConfirmRef,
    canDelete,
    toBeDelete,
    showDeleteConfirm,
    handleDelete,
  };
};

const [useProduct, ProductProvider] = createHookedContext(useHook);
export { ProductProvider, useProduct };

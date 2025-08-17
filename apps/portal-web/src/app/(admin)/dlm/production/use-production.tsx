"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SortingState } from "@tanstack/react-table";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { useAuthContext } from "@/contexts/auth";
import { DeviceMfr, DeviceSeller, DeviceSeries } from "@/features/device";
import { DeviceGenRecord } from "@/features/device-gen-record";
import { Product } from "@/features/product";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { convertDateToBatch } from "@/lib/date";
import { checkPermission, permissions } from "@/lib/route";

import { createProductionPlan } from "./action";
import {
  searchProductionSchema,
  SearchProductionSchemaType,
  createProductionSchema,
  CreateProductionSchemaType,
} from "./schema";

interface HookProp {
  mfrs: DeviceMfr[];
  sellers: DeviceSeller[];
  series: DeviceSeries[];
  products: Product[];
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  deviceGenRecords: DeviceGenRecord[];
}

const useHook = ({
  mfrs,
  sellers,
  series,
  products,
  pageSize,
  pageIndex,
  sorting,
  total,
  deviceGenRecords,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);
  const [exportData, setExportData] = useState<{
    id: string;
    createAt: string;
    quantity: number;
  } | null>(null);
  const [canDownload, setCanDownload] = useState<boolean>(false);
  const toaster = useToast();
  const {
    state: { user },
  } = useAuthContext();

  const mfrOptions = useMemo(
    () => mfrs.map((item) => ({ label: item.mfrName, value: item.id })),
    [mfrs],
  );

  const sellerOptions = useMemo(
    () => sellers.map((item) => ({ label: item.sellerName, value: item.id })),
    [sellers],
  );

  const seriesOptions = useMemo(
    () => series.map((item) => ({ label: item.seriesName, value: item.id })),
    [series],
  );

  const productOptions = useMemo(
    () => products.map((item) => ({ label: item.name, value: item.id })),
    [products],
  );

  const productSearchOptions = useMemo(
    () => products.map((item) => ({ label: item.name, value: item.sku })),
    [products],
  );

  const skuProductMap = useMemo(
    () =>
      products.reduce(
        (map, product) => {
          map[product.sku] = product;
          return map;
        },
        {} as Record<string, Product>,
      ),
    [products],
  );

  const filterForm = useForm<SearchProductionSchemaType>({
    resolver: zodResolver(searchProductionSchema),
    defaultValues: {
      mfrId: "",
      sellerId: "",
      seriesId: "",
      sku: "",
    },
  });

  const createForm = useForm<CreateProductionSchemaType>({
    resolver: zodResolver(createProductionSchema),
    defaultValues: {
      mfrId: "",
      sellerId: "",
      seriesId: "",
      productId: "",
      selectedDate: undefined,
      quantity: "",
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;
  const { watch: watchCreate, reset: resetCreate } = createForm;
  const watchedCreateValues = watchCreate();

  useEffect(() => {
    const downloadPermission = checkPermission({
      requiredPermissions: [permissions.dlm.production.download],
      userPermissions: user?.permissions || [],
    });
    setCanDownload(downloadPermission);
  }, [user?.permissions]);

  useEffect(() => {
    parseAndSetFormValues<SearchProductionSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleDownload = (id: string, createAt: string, quantity: number) => {
    setExportData({ id, createAt, quantity });
    setExportVisible(true);
  };

  const handleCloseExport = () => {
    setExportVisible(false);
    setExportData(null);
  };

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

  const handleCreateDialogClose = () => {
    resetCreate();
    setCreateDialogOpen(false);
  };

  const handleCreateProductionPlan = async (
    data: CreateProductionSchemaType,
  ) => {
    try {
      const mfrWeek = convertDateToBatch(data.selectedDate);
      const selectedProduct = products.find(
        (product) => product.id === data.productId,
      );

      const { success, message } = await createProductionPlan({
        mfrId: data.mfrId,
        sellerId: data.sellerId,
        seriesId: data.seriesId,
        sku: selectedProduct?.sku ?? "",
        mfrWeek,
        quantity: Number(data.quantity),
        guaranteeDays: selectedProduct?.guaranteeDays ?? 0,
      });

      if (success) {
        toaster.success("创建生产计划成功");
        handleCreateDialogClose();
      } else {
        toaster.error(message || "创建生产计划失败");
      }
    } catch (error) {
      console.error("创建生产计划失败:", error);
      toaster.error("创建生产计划失败");
    }
  };

  return {
    mfrOptions,
    sellerOptions,
    seriesOptions,
    productOptions,
    productSearchOptions,
    skuProductMap,
    deviceGenRecords,
    pageSize,
    pageIndex,
    sorting,
    total,
    handleSearch,
    handlePageChange,
    handleSortChange,
    reset,
    filterForm,
    createDialogOpen,
    setCreateDialogOpen,
    createForm,
    watchedCreateValues,
    handleCreateDialogClose,
    handleCreateProductionPlan,
    convertDateToBatch,
    exportVisible,
    setExportVisible,
    exportData,
    handleDownload,
    handleCloseExport,
    canDownload,
  };
};

const [useProduction, ProductionProvider] = createHookedContext(useHook);
export { ProductionProvider, useProduction };

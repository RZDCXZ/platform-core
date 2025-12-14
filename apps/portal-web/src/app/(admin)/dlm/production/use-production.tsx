"use client";

import { useMemo, useState } from "react";

import { DeviceGenRecord } from "@/features/device-gen-record";
import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";
import { Product } from "@/features/product";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { convertDateToBatch } from "@/lib/date";

import { searchProductionSchema, SearchProductionSchemaType } from "./schema";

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
  const [exportVisible, setExportVisible] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [exportData, setExportData] = useState<{
    id: string;
    createAt: string;
    quantity: number;
  } | null>(null);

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

  const searchList = useSearchList<SearchProductionSchemaType>({
    defaultValues: {
      mfrId: "",
      sellerId: "",
      seriesId: "",
      sku: "",
      title: "",
    },
    schema: searchProductionSchema,
    pageIndex,
    pageSize,
    sorting,
  });

  return {
    ...searchList,
    createDialogOpen,
    setCreateDialogOpen,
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
    convertDateToBatch,
    exportVisible,
    setExportVisible,
    setExportData,
    exportData,
    products,
  };
};

const [useProduction, ProductionProvider] = createHookedContext(useHook);
export { ProductionProvider, useProduction };

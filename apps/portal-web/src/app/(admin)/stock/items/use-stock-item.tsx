"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { listStockItem } from "@/app/(admin)/stock/action";
import type { SortingState } from "@/components/data-table";
import type {
  Device,
  DeviceMfr,
  DeviceSeller,
  DeviceSeries,
  ListDeviceQuery,
} from "@/features/device";
import type { Reseller } from "@/features/reseller";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { stockItemSearchSchema } from "./schema";

import type { StockItemSearchSchemaType } from "./schema";

interface HookProp {
  devices: Device[];
  resellers: Reseller[];
  series: DeviceSeries[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  mfrs: DeviceMfr[];
  sellers: DeviceSeller[];
}

const useHook = ({
  devices,
  resellers,
  series,
  total,
  pageSize,
  pageIndex,
  sorting,
  mfrs,
  sellers,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [orderSyncDrawerVisible, setOrderSyncDrawerVisible] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);

  const listDevicesApi = async (query: ListDeviceQuery) => {
    const res = await listStockItem(query);
    return res.data;
  };

  // 数据检索
  const { handleSubmit, reset, setValue, watch, getValues, formState } =
    useForm<StockItemSearchSchemaType>({
      resolver: zodResolver(stockItemSearchSchema),
      defaultValues: {
        sn: [],
        mfrWeek: [],
        sku: [],
        status: [],
        stockStatus: [],
        stockReseller: [],
        abnormalStates: [],
        salesOrderNo: [],
        seriesId: [],
        sellerId: [],
        mfrId: [],
      },
    });

  useEffect(() => {
    parseAndSetFormValues<StockItemSearchSchemaType>(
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

  // 数据导出查询
  const handleFetchForExport = async (query: ListDeviceQuery) => {
    //跟page一样如果没有设备系列说明没有权限访问任何设备
    if (!series || series.length === 0) {
      return { result: [], total: 0 };
    }
    const res = await listStockItem(query);
    return res.data;
  };

  return {
    devices,
    resellers,
    formState,
    series,
    exportVisible,
    setExportVisible,
    listDevicesApi,
    reset,
    setValue,
    watch,
    total,
    pageIndex,
    pageSize,
    searchParams,
    handleSearch,
    handlePageChange,
    handleSortChange,
    orderSyncDrawerVisible,
    setOrderSyncDrawerVisible,
    sorting,
    handleFetchForExport,
    mfrs,
    sellers,
  };
};

const [useStockItem, StockItemProvider] = createHookedContext(useHook);
export { StockItemProvider, useStockItem };

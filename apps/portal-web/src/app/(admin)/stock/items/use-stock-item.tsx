"use client";

import { useState } from "react";

import { listStockItem } from "@/app/(admin)/stock/action";
import type { Device } from "@/features/device";
import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";
import type { Reseller } from "@/features/reseller";
import { sortingStateToString } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import type { SearchParamsType } from "@/types/search";

import { toQuery } from "./helper";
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
  // 使用 useSearchList 统一管理搜索逻辑
  const [list, setList] = useState<Device[]>(devices);
  const [totalState, setTotalState] = useState<number>(total);
  const [pageIdx, setPageIdx] = useState<number>(pageIndex);
  const [pgSize, setPgSize] = useState<number>(pageSize);
  const [sortingStr, setSortingStr] = useState<string | undefined>(sorting);
  const searchList = useSearchList<StockItemSearchSchemaType>({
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
    schema: stockItemSearchSchema,
    pageSize: pgSize,
    pageIndex: pageIdx,
    sorting: sortingStr,
    syncToUrl: false,
    onSearch: async (formValues) => {
      const buildSearchParams = (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ): SearchParamsType => {
        const sortValue = overrides?.sort ?? sortingStr;
        return {
          ...(formData as unknown as Record<string, string[] | undefined>),
          pageIndex: String(overrides?.pageIndex ?? pageIdx),
          pageSize: String(overrides?.pageSize ?? pgSize),
          sort:
            sortValue && sortValue.trim().length > 0
              ? (sortValue as string)
              : undefined,
        };
      };
      const fetchAndSet = async (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ) => {
        const res = await listStockItem(
          toQuery(
            buildSearchParams(formData, overrides),
            series,
            sellers,
            mfrs,
          ),
        );
        setList(res.data?.result || []);
        setTotalState(res.data?.total || 0);
      };
      await fetchAndSet(formValues);
    },
    onPageChange: async (formValues, index, size) => {
      const buildSearchParams = (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ): SearchParamsType => {
        const sortValue = overrides?.sort ?? sortingStr;
        return {
          ...(formData as unknown as Record<string, string[] | undefined>),
          pageIndex: String(overrides?.pageIndex ?? pageIdx),
          pageSize: String(overrides?.pageSize ?? pgSize),
          sort:
            sortValue && sortValue.trim().length > 0
              ? (sortValue as string)
              : undefined,
        };
      };
      const fetchAndSet = async (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ) => {
        const res = await listStockItem(
          toQuery(
            buildSearchParams(formData, overrides),
            series,
            sellers,
            mfrs,
          ),
        );
        setList(res.data?.result || []);
        setTotalState(res.data?.total || 0);
      };
      setPageIdx(index);
      setPgSize(size);
      await fetchAndSet(formValues, { pageIndex: index, pageSize: size });
    },
    onSortChange: async (formValues, sortingState) => {
      const buildSearchParams = (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ): SearchParamsType => {
        const sortValue = overrides?.sort ?? sortingStr;
        return {
          ...(formData as unknown as Record<string, string[] | undefined>),
          pageIndex: String(overrides?.pageIndex ?? pageIdx),
          pageSize: String(overrides?.pageSize ?? pgSize),
          sort:
            sortValue && sortValue.trim().length > 0
              ? (sortValue as string)
              : undefined,
        };
      };
      const fetchAndSet = async (
        formData: StockItemSearchSchemaType,
        overrides?: Partial<{
          pageIndex: number;
          pageSize: number;
          sort?: string;
        }>,
      ) => {
        const res = await listStockItem(
          toQuery(
            buildSearchParams(formData, overrides),
            series,
            sellers,
            mfrs,
          ),
        );
        setList(res.data?.result || []);
        setTotalState(res.data?.total || 0);
      };
      const sort = sortingStateToString(sortingState);
      setSortingStr(sort);
      setPageIdx(0);
      await fetchAndSet(formValues, { pageIndex: 0, sort: sort });
    },
  });

  return {
    ...searchList,
    devices: list,
    resellers,
    series,
    total: totalState,
    mfrs,
    sellers,
    pageIndex: pageIdx,
    pageSize: pgSize,
    sorting: sortingStr,
  };
};

const [useStockItem, StockItemProvider] = createHookedContext(useHook);
export { StockItemProvider, useStockItem };

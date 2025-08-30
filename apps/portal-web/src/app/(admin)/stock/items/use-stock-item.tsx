"use client";

import type {
  Device,
  DeviceMfr,
  DeviceSeller,
  DeviceSeries,
} from "@/features/device";
import type { Reseller } from "@/features/reseller";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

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
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    devices,
    resellers,
    series,
    total,
    mfrs,
    sellers,
  };
};

const [useStockItem, StockItemProvider] = createHookedContext(useHook);
export { StockItemProvider, useStockItem };

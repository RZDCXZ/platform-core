"use client";

import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import type { DeviceSeries } from "@/features/device-series";
import type { Reseller } from "@/features/reseller";
import type { StockTimeline } from "@/features/stock";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { stockStatsSearchSchema } from "./schema";

import type { StockStatsSearchSchemaType } from "./schema";

interface HookProp {
  resellers: Reseller[];
  sellers: DeviceSeller[];
  series: DeviceSeries[];
  mfrs: DeviceMfr[];
  stats: StockTimeline[];
  latestState?: StockTimeline;
}

const useHook = ({
  stats,
  latestState,
  resellers,
  sellers,
  series,
  mfrs,
}: HookProp) => {
  // 使用 useSearchList 统一管理搜索逻辑 (无分页和排序)
  const searchList = useSearchList<StockStatsSearchSchemaType>({
    defaultValues: {
      reseller: [],
      sellerNo: [],
      seriesNo: [],
      sku: [],
      mfrNo: [],
      lotNo: [],
    },
    schema: stockStatsSearchSchema,
    pageSize: 0, // 无分页
    pageIndex: 0, // 无分页
    sorting: undefined, // 无排序
  });

  return {
    ...searchList,
    stats,
    latestState,
    resellers,
    sellers,
    series,
    mfrs,
  };
};

const [useStockStats, StockStatsProvider] = createHookedContext(useHook);
export { StockStatsProvider, useStockStats };

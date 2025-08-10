"use client";

import type { DeviceSeries } from "@/features/device";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list.tsx";

import { searchSeriesSchema } from "./schema";

interface HookProp {
  series: DeviceSeries[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({ series, pageSize, pageIndex, sorting, total }: HookProp) => {
  const searchList = useSearchList({
    defaultValues: {
      seriesName: "",
      id: "",
      seriesNo: "",
    },
    schema: searchSeriesSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    series,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { useSeries, SeriesProvider };

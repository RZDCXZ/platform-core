"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { generateItemsQueryString } from "@/app/(admin)/stock/stats/helper";
import type { DeviceMfr, DeviceSeller } from "@/features/device";
import type { DeviceSeries } from "@/features/device-series";
import type { Reseller } from "@/features/reseller";
import type { StockTimeline } from "@/features/stock";
import { generateQueryString, parseAndSetFormValues } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const [itemsQueryString, setItemsQueryString] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    getValues,
    formState,
  } = useForm<StockStatsSearchSchemaType>({
    resolver: zodResolver(stockStatsSearchSchema),
    defaultValues: {
      reseller: [],
      sellerNo: [],
      seriesNo: [],
      sku: [],
      mfrNo: [],
      lotNo: [],
    },
  });
  useEffect(() => {
    parseAndSetFormValues<StockStatsSearchSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
    setItemsQueryString(
      generateItemsQueryString(searchParams, sellers, mfrs, series),
    );
  }, [searchParams, setValue, getValues, sellers, mfrs, series]);
  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString(data);
    router.push(`?${queryString}`);
  });

  return {
    stats,
    latestState,
    resellers,
    register,
    reset,
    setValue,
    watch,
    handleSearch,
    sellers,
    series,
    mfrs,
    itemsQueryString,
    formState,
  };
};

const [useStockStats, StockStatsProvider] = createHookedContext(useHook);
export { StockStatsProvider, useStockStats };

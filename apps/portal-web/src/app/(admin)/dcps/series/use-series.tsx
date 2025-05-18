"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import type { DeviceSeries } from "@/features/device";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { searchSeriesSchema } from "./schema";

import type { SearchSeriesSchemaType } from "./schema";

interface HookProp {
  series: DeviceSeries[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({ series, pageSize, pageIndex, sorting, total }: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    handleSubmit,
    setValue,
    getValues,
    control: filterControl,
    reset,
  } = useForm({
    resolver: zodResolver(searchSeriesSchema),
    defaultValues: {
      seriesName: "",
      id: "",
      seriesNo: "",
    },
  });

  useEffect(() => {
    parseAndSetFormValues<SearchSeriesSchemaType>(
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

  return {
    series,
    reset,
    filterControl,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [useSeries, SeriesProvider] = createHookedContext(useHook);
export { useSeries, SeriesProvider };

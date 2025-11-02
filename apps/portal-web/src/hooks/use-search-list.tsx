"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import {
  useForm,
  type UseFormReturn,
  type FieldValues,
  type Path,
  type DefaultValues,
} from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";

import type { ZodSchema } from "zod";

interface SearchListOption<T extends FieldValues> {
  defaultValues: DefaultValues<T>;
  schema?: ZodSchema<T>;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  currentTab?: string; // 当前选中的标签页
  syncToUrl?: boolean; // 是否与 URL 同步（默认 true）
  // 当 syncToUrl 为 false 时触发的回调
  onSearch?: (data: T) => void | Promise<void>;
  onPageChange?: (
    data: T,
    pageIndex: number,
    pageSize: number,
  ) => void | Promise<void>;
  onSortChange?: (
    data: T,
    sortingState: SortingState,
  ) => void | Promise<void>;
}

interface SearchListReturn<T extends FieldValues> {
  filterForm: UseFormReturn<T>;
  handleSearch: () => void;
  handlePageChange: (index: number, size: number) => void;
  handleSortChange: (sortingState: SortingState) => void;
  reset: () => void;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

export function useSearchList<T extends FieldValues>({
  defaultValues,
  schema,
  pageSize,
  pageIndex,
  sorting,
  currentTab,
  syncToUrl = true,
  onSearch,
  onPageChange,
  onSortChange,
}: SearchListOption<T>): SearchListReturn<T> {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filterForm = useForm<T>({
    resolver: schema ? zodResolver(schema) : undefined,
    defaultValues,
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    if (searchParams) {
      parseAndSetFormValues<T>(
        searchParams,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- value from URL params is dynamic
        (key: keyof T, value: any) => setValue(key as Path<T>, value),
        getValues,
      );
    }
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    if (!syncToUrl) {
      void onSearch?.(data);
      return;
    }
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
      tab: currentTab,
    });
    router.push(`?${queryString}`);
  });

  const handlePageChange = (index: number, size: number) => {
    if (!syncToUrl) {
      void onPageChange?.(getValues(), index, size);
      return;
    }
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      tab: currentTab,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    if (!syncToUrl) {
      void onSortChange?.(getValues(), sortingState);
      return;
    }
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
      tab: currentTab,
    });
    router.push(`?${queryString}`);
  };

  return {
    filterForm,
    handleSearch,
    handlePageChange,
    handleSortChange,
    reset,
    pageSize,
    pageIndex,
    sorting,
  };
}

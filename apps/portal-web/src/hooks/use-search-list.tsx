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
  onSortChange?: (data: T, sortingState: SortingState) => void | Promise<void>;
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

  const { handleSubmit, reset, setValue, getValues, clearErrors } = filterForm;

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

  // 获取有效的表单值，过滤掉验证失败的字段
  const getValidFormValues = async (): Promise<Partial<T>> => {
    const values = getValues();
    if (!schema) {
      return values;
    }

    // 整体验证，如果通过就直接返回所有值
    const fullResult = schema.safeParse(values);
    if (fullResult.success) {
      return fullResult.data;
    }

    // 如果整体验证失败，逐个字段验证，只保留有效的字段
    // 通过检查验证错误来确定哪些字段是无效的
    const validValues: Partial<T> = {};
    const valueKeys = Object.keys(values) as Array<keyof T>;

    // 检查验证错误，找出哪些字段验证失败
    const errorKeys = new Set<string>();
    if (fullResult.error) {
      for (const error of fullResult.error.errors) {
        if (error.path && error.path.length > 0) {
          errorKeys.add(String(error.path[0]));
        }
      }
    }

    // 只保留没有错误的字段
    for (const key of valueKeys) {
      const keyStr = String(key);
      if (!errorKeys.has(keyStr)) {
        // 字段验证通过，保留
        validValues[key] = values[key];
      } else {
        // 清除无效字段的值和错误提示
        setValue(key as Path<T>, "" as T[typeof key]);
        clearErrors(key as Path<T>);
      }
    }

    return validValues;
  };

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

  const handlePageChange = async (index: number, size: number) => {
    if (!syncToUrl) {
      void onPageChange?.(getValues(), index, size);
      return;
    }
    // 翻页时先校验搜索条件，只保留有效的搜索条件
    const validValues = await getValidFormValues();
    const queryString = generateQueryString({
      ...validValues,
      pageIndex: index,
      pageSize: size,
      sort: sorting,
      tab: currentTab,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = async (sortingState: SortingState) => {
    if (!syncToUrl) {
      void onSortChange?.(getValues(), sortingState);
      return;
    }
    // 排序时先校验搜索条件，只保留有效的搜索条件
    const validValues = await getValidFormValues();
    const queryString = generateQueryString({
      ...validValues,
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

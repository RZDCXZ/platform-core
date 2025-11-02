"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  color?: string;
}

export interface UseAsyncOptionsParams<T = unknown> {
  /**
   * 获取数据的函数
   * @param query 包含 limit、offset 和 search 的查询参数
   * @returns 返回结果数组和总数
   */
  fetchFn: (query: {
    limit: number;
    offset: number;
    search?: string;
  }) => Promise<{ result: T[]; total?: number }>;

  /**
   * 将原始数据转换为选项格式
   */
  transform: (item: T) => AsyncOption;

  /**
   * 每页加载数量，默认 10
   */
  pageSize?: number;

  /**
   * 搜索防抖延迟时间（毫秒），默认 300
   */
  debounceMs?: number;

  /**
   * 是否启用，默认 true
   * 当为 false 时不会自动加载数据
   */
  enabled?: boolean;

  /**
   * 重置 key，当此值变化时会自动重置状态并重新加载
   */
  resetKey?: string | number;

  /**
   * 默认选项，用于编辑时显示已选中但不在第一页的选项
   */
  defaultOptions?: AsyncOption[];
}

export interface UseAsyncOptionsReturn {
  /** 当前选项列表 */
  options: AsyncOption[];

  /** 是否正在加载（首次或搜索） */
  loading: boolean;

  /** 是否正在加载更多 */
  loadingMore: boolean;

  /** 是否还有更多数据 */
  hasMore: boolean;

  /** 当前搜索关键词 */
  searchValue: string;

  /** 设置搜索关键词 */
  setSearchValue: (value: string) => void;

  /** 加载更多数据 */
  loadMore: () => Promise<void>;

  /** 重置所有状态 */
  reset: () => void;

  /** 错误信息 */
  error: Error | null;
}

/**
 * 用于异步加载选项的 Hook
 * 支持搜索防抖和滚动分页
 */
export function useAsyncOptions<T = unknown>({
  fetchFn,
  transform,
  pageSize = 10,
  debounceMs = 300,
  enabled = true,
  resetKey,
  defaultOptions = [],
}: UseAsyncOptionsParams<T>): UseAsyncOptionsReturn {
  const [options, setOptions] = useState<AsyncOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);

  // 用于存储防抖定时器
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 用于跟踪当前请求的搜索值，避免竞态条件
  const currentSearchRef = useRef<string>("");
  // 用于跟踪是否正在请求中
  const isRequestingRef = useRef(false);
  // 用于存储默认选项（编辑时的初始值）
  const defaultOptionsRef = useRef<AsyncOption[]>(defaultOptions);

  /**
   * 加载数据
   */
  const loadData = useCallback(
    async (search: string, currentOffset: number, append = false) => {
      if (isRequestingRef.current || !enabled) return;

      isRequestingRef.current = true;
      const isLoadingMore = append && currentOffset > 0;

      if (isLoadingMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await fetchFn({
          limit: pageSize,
          offset: currentOffset,
          search: search || undefined,
        });

        const newOptions = response.result.map(transform);

        // 检查搜索值是否已经改变，如果改变了就不更新状态
        if (currentSearchRef.current !== search) {
          return;
        }

        // 合并选项，总是包含 defaultOptions（保证已选项始终显示正确）
        if (append) {
          // 追加时也需要去重，避免 defaultOptions 和后续加载的数据重复
          setOptions((prev) => {
            const map = new Map<string | number, AsyncOption>();
            // 先添加已有的选项
            prev.forEach((opt) => map.set(opt.value, opt));
            // 再添加新选项（如果 value 已存在则跳过）
            newOptions.forEach((opt) => {
              if (!map.has(opt.value)) map.set(opt.value, opt);
            });
            return Array.from(map.values());
          });
        } else {
          if (defaultOptionsRef.current.length > 0) {
            // 合并 newOptions 和 defaultOptions，按 value 去重
            const map = new Map<string | number, AsyncOption>();
            // defaultOptions 优先（有正确的 label）
            defaultOptionsRef.current.forEach((opt) => map.set(opt.value, opt));
            // 添加 newOptions
            newOptions.forEach((opt) => {
              if (!map.has(opt.value)) map.set(opt.value, opt);
            });
            setOptions(Array.from(map.values()));
          } else {
            setOptions(newOptions);
          }
        }

        setOffset(currentOffset);
        // 根据返回结果判断是否还有更多数据
        // 如果返回的数据量小于 pageSize，说明已经是最后一页
        setHasMore(newOptions.length >= pageSize);
      } catch (err) {
        console.error("加载选项失败:", err);
        setError(err instanceof Error ? err : new Error("加载选项失败"));

        if (!append) {
          setOptions([]);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
        isRequestingRef.current = false;
      }
    },
    [fetchFn, transform, pageSize, enabled],
  );

  /**
   * 加载更多数据
   */
  const loadMore = useCallback(async () => {
    if (!hasMore || loading || loadingMore || !enabled) return;

    const newOffset = offset + pageSize;
    await loadData(searchValue, newOffset, true);
  }, [
    hasMore,
    loading,
    loadingMore,
    offset,
    pageSize,
    searchValue,
    loadData,
    enabled,
  ]);

  /**
   * 重置所有状态
   */
  const reset = useCallback(() => {
    setOptions([]);
    setSearchValue("");
    setOffset(0);
    setError(null);
    setLoading(false);
    setLoadingMore(false);
    setHasMore(true);
    currentSearchRef.current = "";

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  /**
   * 更新 defaultOptionsRef
   */
  useEffect(() => {
    defaultOptionsRef.current = defaultOptions;
  }, [defaultOptions]);

  /**
   * 当 resetKey 变化时，重置状态并重新加载
   */
  useEffect(() => {
    if (resetKey === undefined) return;

    // 重置状态，但立即设置 defaultOptions（避免显示 ID）
    if (defaultOptionsRef.current.length > 0) {
      setOptions(defaultOptionsRef.current);
    } else {
      setOptions([]);
    }
    setSearchValue("");
    setOffset(0);
    setError(null);
    setLoading(false);
    setLoadingMore(false);
    setHasMore(true);
    currentSearchRef.current = "";

    // 清除旧的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    // 如果启用，立即加载数据
    if (enabled) {
      void loadData("", 0, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- resetKey 变化时需要重新加载，不需要依赖其他值
  }, [resetKey]);

  /**
   * 处理搜索值变化（带防抖）
   */
  useEffect(() => {
    if (!enabled) return;

    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // 更新当前搜索值引用
    currentSearchRef.current = searchValue;

    // 设置新的防抖定时器
    debounceTimerRef.current = setTimeout(() => {
      // 搜索时重置 offset
      void loadData(searchValue, 0, false);
    }, debounceMs);

    // 清理函数
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchValue, debounceMs, loadData, enabled]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    options,
    loading,
    loadingMore,
    hasMore,
    searchValue,
    setSearchValue,
    loadMore,
    reset,
    error,
  };
}

import { useState, useCallback } from "react";

import { ThumbnailState } from "@/components/file-viewer/types/thumbnail";

/**
 * 缩略图状态管理 Hook
 *
 * 提供统一的缩略图状态管理，包括加载、成功、错误状态的切换
 * 以及对应的状态更新方法
 */
export const useThumbnailState = (
  initialState: ThumbnailState = ThumbnailState.LOADING
) => {
  const [state, setState] = useState<ThumbnailState>(initialState);
  const [error, setError] = useState<string | null>(null);

  const setLoading = useCallback(() => {
    setState(ThumbnailState.LOADING);
    setError(null);
  }, []);

  const setSuccess = useCallback(() => {
    setState(ThumbnailState.SUCCESS);
    setError(null);
  }, []);

  const setErrorState = useCallback((errorMessage?: string) => {
    setState(ThumbnailState.ERROR);
    setError(errorMessage || "加载失败");
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
    setError(null);
  }, [initialState]);

  return {
    state,
    error,
    isLoading: state === ThumbnailState.LOADING,
    isSuccess: state === ThumbnailState.SUCCESS,
    isError: state === ThumbnailState.ERROR,
    setLoading,
    setSuccess,
    setError: setErrorState,
    reset
  };
};

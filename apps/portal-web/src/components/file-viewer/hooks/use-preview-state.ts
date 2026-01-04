import { useState, useCallback } from "react";

import { PreviewState } from "@/components/file-viewer/types/preview";

/**
 * 预览组件状态管理 Hook
 *
 * 提供统一的预览组件状态管理，包括加载、成功、错误状态的切换
 * 以及对应的状态更新方法
 */
export const usePreviewState = (
  initialState: PreviewState = PreviewState.LOADING,
) => {
  const [state, setState] = useState<PreviewState>(initialState);
  const [error, setError] = useState<string | null>(null);

  const setLoading = useCallback(() => {
    setState(PreviewState.LOADING);
    setError(null);
  }, []);

  const setSuccess = useCallback(() => {
    setState(PreviewState.SUCCESS);
    setError(null);
  }, []);

  const setErrorState = useCallback((errorMessage?: string) => {
    setState(PreviewState.ERROR);
    setError(errorMessage || "加载失败");
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
    setError(null);
  }, [initialState]);

  return {
    state,
    error,
    isLoading: state === PreviewState.LOADING,
    isSuccess: state === PreviewState.SUCCESS,
    isError: state === PreviewState.ERROR,
    setLoading,
    setSuccess,
    setError: setErrorState,
    reset,
  };
};

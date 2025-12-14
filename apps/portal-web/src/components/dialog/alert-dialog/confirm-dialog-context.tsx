"use client";

import React, { createContext, useContext, useRef, useState } from "react";

import { ConfirmDialog, type ConfirmDialogProps } from "./confirm-dialog";

interface ConfirmDialogOptions {
  title?: string;
  maxTitleLines?: number;
  description?: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm?: () => Promise<void> | void;
}

interface ConfirmDialogContextValue {
  confirm: (options?: ConfirmDialogOptions) => Promise<boolean>;
}

const ConfirmDialogContext = createContext<ConfirmDialogContextValue | null>(
  null,
);

/**
 * 获取确认对话框上下文的 Hook
 *
 * @example
 * const confirmDialog = useConfirmDialog();
 *
 * // 基础用法
 * const confirmed = await confirmDialog.confirm({
 *   title: "确认删除",
 *   description: "您确定要删除这个项目吗？",
 *   variant: "destructive"
 * });
 *
 * // 带异步操作
 * await confirmDialog.confirm({
 *   title: "确认删除",
 *   description: "删除后无法恢复",
 *   variant: "destructive",
 *   onConfirm: async () => {
 *     await deleteAPI(id);
 *     toast.success("删除成功");
 *   }
 * });
 */
export const useConfirmDialog = () => {
  const context = useContext(ConfirmDialogContext);
  if (!context) {
    throw new Error(
      "useConfirmDialog must be used within ConfirmDialogProvider",
    );
  }
  return context;
};

/**
 * 确认对话框上下文提供者
 *
 * 提供全局的确认对话框功能，需要在应用的根组件中使用
 *
 * @example
 * <ConfirmDialogProvider>
 *   <App />
 * </ConfirmDialogProvider>
 */
export const ConfirmDialogProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [dialogState, setDialogState] = useState<
    Omit<ConfirmDialogProps, "onConfirm" | "onCancel" | "onOpenChange"> & {
      open: boolean;
      originalOnConfirm?: () => Promise<void> | void;
    }
  >({
    open: false,
    title: "确认操作",
    description: "您确定要执行此操作吗？",
    confirmText: "确认",
    cancelText: "取消",
    variant: "default",
    isLoading: false,
    maxTitleLines: 1,
  });

  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = (options: ConfirmDialogOptions = {}): Promise<boolean> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setDialogState({
        open: true,
        isLoading: false,
        title: options.title || "确认操作",
        description: options.description || "您确定要执行此操作吗？",
        confirmText: options.confirmText || "确认",
        cancelText: options.cancelText || "取消",
        variant: options.variant || "default",
        maxTitleLines: options.maxTitleLines ?? 1,
        originalOnConfirm: options.onConfirm,
      });
    });
  };

  const handleConfirm = async () => {
    if (dialogState.originalOnConfirm) {
      setDialogState((prev) => ({ ...prev, isLoading: true }));
      try {
        // 等待异步操作完成
        await dialogState.originalOnConfirm();
        // 异步操作完成后，先 resolve Promise
        resolveRef.current?.(true);
        // 然后关闭弹窗
        setDialogState((prev) => ({ ...prev, isLoading: false, open: false }));
      } catch (error) {
        setDialogState((prev) => ({ ...prev, isLoading: false }));
        // 发生错误时不关闭弹窗，让用户重试
        throw error;
      }
    } else {
      resolveRef.current?.(true);
      setDialogState((prev) => ({ ...prev, open: false }));
    }
  };

  const handleCancel = () => {
    resolveRef.current?.(false);
    setDialogState((prev) => ({ ...prev, open: false }));
  };

  const handleOpenChange = (open: boolean) => {
    // 只有在非加载状态且尝试关闭时才允许关闭
    if (!open && !dialogState.isLoading) {
      resolveRef.current?.(false);
      setDialogState((prev) => ({ ...prev, open: false }));
    }
    // 如果正在加载中，忽略关闭请求
  };

  return (
    <ConfirmDialogContext.Provider value={{ confirm }}>
      {children}
      <ConfirmDialog
        open={dialogState.open}
        title={dialogState.title}
        description={dialogState.description}
        confirmText={dialogState.confirmText}
        cancelText={dialogState.cancelText}
        variant={dialogState.variant}
        isLoading={dialogState.isLoading}
        maxTitleLines={dialogState.maxTitleLines}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        onOpenChange={handleOpenChange}
      />
    </ConfirmDialogContext.Provider>
  );
};

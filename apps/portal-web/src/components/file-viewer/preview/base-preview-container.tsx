"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import React from "react";

import { BasePreviewContainerProps, PreviewState } from "@/components/file-viewer/types/preview";
import { getFileTypeIcon } from "@/components/uploader/utils";
import { cn } from "@/lib/utils";

/**
 * 基础预览容器组件
 *
 * 统一处理加载、错误状态的UI展示，提供一致的交互方式和容错处理
 * 参考 BaseThumbnailContainer 的设计，适配预览组件的需求
 */
export const BasePreviewContainer: React.FC<BasePreviewContainerProps> = ({
  state,
  error,
  children,
  className,
  type = "",
  name,
  background = "muted",
  loadingComponent,
  errorComponent,
  loadingText = "加载中...",
  errorText = "加载失败"
}) => {
  // 背景样式映射
  const backgroundClassName = {
    white: "bg-white",
    black: "bg-black",
    transparent: "bg-transparent",
    muted: "bg-gray-50 dark:bg-gray-800"
  }[background];

  // 统一的容器样式类名
  const containerClassName = cn(
    "relative w-full h-full flex items-center justify-center",
    backgroundClassName,
    className
  );

  // 加载状态
  if (state === PreviewState.LOADING) {
    if (loadingComponent) {
      return <div className={containerClassName}>{loadingComponent}</div>;
    }

    return (
      <div className={containerClassName}>
        <div className="flex flex-col items-center justify-center text-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
          <div className="text-sm text-muted-foreground">{loadingText}</div>
        </div>
      </div>
    );
  }

  // 错误状态
  if (state === PreviewState.ERROR) {
    if (errorComponent) {
      return <div className={containerClassName}>{errorComponent}</div>;
    }

    return (
      <div
        className={cn(containerClassName, "bg-red-50 dark:bg-red-900/20")}
        title={error || errorText}
      >
        <div className="flex flex-col items-center justify-center text-center p-8">
          <AlertCircle className="h-8 w-8 text-red-500 dark:text-red-400 mb-3" />
          <div className="text-sm text-red-600 dark:text-red-400 mb-2">{errorText}</div>
          {type && (
            <div className="mt-4">
              {getFileTypeIcon(type, "w-16 h-16 text-red-400 dark:text-red-500", name)}
            </div>
          )}
          {name && (
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              {name}
            </div>
          )}
          {error && (
            <div className="text-xs text-red-500 dark:text-red-400 mt-2 max-w-sm break-words">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }  // 成功状态 - 显示实际内容
  return <div className={containerClassName}>{children}</div>;
};

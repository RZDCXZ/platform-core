"use client";

import React from "react";

import { ThumbnailState, type BaseThumbnailContainerProps } from "@/components/file-viewer/types/thumbnail";
import { getFileTypeIcon } from "@/components/uploader/utils";
import { cn } from "@/lib/utils";

/**
 * 基础缩略图容器组件
 *
 * 统一处理加载、错误状态的UI展示，提供一致的交互方式和容错处理
 * 整合了原 ThumbnailContainer 的功能，包括头像样式和容器定位
 */
export const BaseThumbnailContainer: React.FC<BaseThumbnailContainerProps> = ({
  state,
  error,
  children,
  className,
  type = "",
  name,
  loadingComponent,
  errorComponent,
  avatarStyle = false
}) => {
  // 统一的容器样式类名
  const containerClassName = cn(
    "relative w-full h-full overflow-hidden",
    avatarStyle ? "rounded-full" : "",
    className
  );

  // 加载状态
  if (state === ThumbnailState.LOADING) {
    if (loadingComponent) {
      return <div className={containerClassName}>{loadingComponent}</div>;
    }

    return (
      <div className={cn(containerClassName, "flex items-center justify-center bg-gray-100 dark:bg-gray-800 animate-pulse")}>
        {getFileTypeIcon(type, "w-1/3 h-1/3 text-gray-400", name)}
      </div>
    );
  }

  // 错误状态
  if (state === ThumbnailState.ERROR) {
    if (errorComponent) {
      return <div className={containerClassName}>{errorComponent}</div>;
    }

    return (
      <div
        className={cn(containerClassName, "flex items-center justify-center bg-red-50 dark:bg-red-900/20")}
        title={error || "加载失败"}
      >
        {getFileTypeIcon(type, "w-1/3 h-1/3 text-red-400 dark:text-red-500", name)}
      </div>
    );
  }

  // 成功状态 - 显示实际内容
  return <div className={containerClassName}>{children}</div>;
};

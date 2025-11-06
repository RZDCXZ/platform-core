"use client";

/**
 * 文件缩略图组件
 *
 * 基于 generateThumbnail 函数实现的缩略图组件，专注于动态生成缩略图。
 *
 * 主要特性：
 * - 使用统一的 generateThumbnail API 生成缩略图
 * - 支持更细粒度的缩略图配置
 * - 改进的加载状态和错误处理
 * - 更好的性能优化和缓存机制
 */

import React from "react";

import { cn } from "@/lib/utils";

import { FileNameOverlay } from "./components/thumbnail/file-name-overlay";
import { HoverButtons } from "./components/thumbnail/hover-buttons";
import { ThumbnailContent } from "./components/thumbnail/thumbnail-content";
import {
  SIZE_MAP,
  BACKGROUND_MAP,
  ROUNDED_MAP,
  DEFAULT_THUMBNAIL_OPTIONS
} from "./constants/thumbnail";
import { FilePreviewModal } from "./file-preview-modal";
import {
  useThumbnailGeneration,
  usePreview,
  useButtons,
  useDisplayContent,
  useRiveOptions
} from "./hooks/thumbnail";

import type { FileThumbnailProps } from "./types/thumbnail";

/**
 * 文件缩略图组件
 */
export const FileThumbnail: React.FC<FileThumbnailProps> = ({
  name,
  type = "",
  fileUrl,
  size = "sm",
  rounded = "default",
  className,
  objectFit = "cover",
  showFileName = false,
  nameLines = 2,
  iconSize = "md",
  background = "muted",
  thumbnailOptions = DEFAULT_THUMBNAIL_OPTIONS,
  enableThumbnail = true,
  showErrorState = false,
  enablePreview = true,
  previewTitle,
  buttons = [],
  buttonsLayout = "horizontal",
  riveOptions,
  onThumbnailError,
  onThumbnailGenerated,
  onPreviewOpen,
  onPreviewClose,
}) => {
  // 使用自定义 hooks
  const { thumbnailState } = useThumbnailGeneration({
    fileUrl,
    enableThumbnail,
    thumbnailOptions,
    onThumbnailError,
    onThumbnailGenerated,
  });

  const enhancedRiveOptions = useRiveOptions({
    riveOptions,
    onThumbnailError,
  });

  const {
    previewModalOpen,
    previewButton,
    handlePreviewClose,
  } = usePreview({
    enablePreview,
    fileUrl,
    previewTitle,
    onPreviewOpen,
    onPreviewClose,
  });

  const allButtons = useButtons({ previewButton, buttons });

  const displayContent = useDisplayContent({
    name,
    thumbnailState,
    showErrorState,
    fileUrl,
  });

  // 计算容器样式
  const containerClassName = cn(
    // 基础样式
    "relative overflow-hidden flex items-center justify-center group",
    // 尺寸：如果指定了 size，使用预定义尺寸，否则使用 w-full h-full
    size ? SIZE_MAP[size] : "w-full h-full",
    // 背景和圆角
    BACKGROUND_MAP[background],
    ROUNDED_MAP[rounded],
    className
  );

  return (
    <>
      <div className={containerClassName}>
        {/* 主要内容 */}
        <ThumbnailContent
          displayContent={displayContent}
          objectFit={objectFit}
          iconSize={iconSize}
          showFileName={showFileName}
          name={name}
          nameLines={nameLines}
          type={type}
          fileUrl={fileUrl}
          thumbnailError={thumbnailState.error}
          riveOptions={enhancedRiveOptions}
        />

        {/* 文件名叠加层 - 仅在图片模式且启用文件名显示时显示 */}
        <FileNameOverlay
          name={name}
          nameLines={nameLines}
          show={displayContent.type === "image" && showFileName}
        />

        {/* 悬停操作按钮 */}
        <HoverButtons
          buttons={allButtons}
          buttonsLayout={buttonsLayout}
        />
      </div>

      {/* 预览模态框 */}
      {enablePreview && (
        <FilePreviewModal
          open={previewModalOpen}
          title={previewTitle || name}
          name={name}
          type={type}
          fileUrl={fileUrl}
          onClose={handlePreviewClose}
        />
      )}
    </>
  );
};

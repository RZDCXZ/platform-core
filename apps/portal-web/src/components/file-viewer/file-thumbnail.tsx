"use client";

/**
 * 文件缩略图组件
 *
 * 通用的文件内容显示组件，支持图片、视频、PDF、音频等多种文件类型的预览和缩略图展示。
 * 可用于替换各种上下文中的文件内容展示需求。
 *
 * 特性：
 * - 支持 File 对象和 URL 字符串
 * - 自动管理 File 对象的临时 URL 创建和清理
 * - 支持高级缩略图生成（视频帧提取、PDF 预览、音频波形）
 */

import React from "react";

import { isImageType, isVideoType, isPDFType, isRiveType, getFileTypeIcon, getFileNameFromUrl } from "@/components/uploader/utils";
import { cn } from "@/lib/utils";

import { ImageThumbnail, PDFThumbnail, RiveThumbnail, VideoThumbnail } from "./thumbnail";

import type { FileInfo } from "./types/file-info";

/**
 * 文件缩略图组件属性
 */
export interface FileThumbnailProps extends FileInfo {
  /** 是否使用头像样式（圆形） */
  avatarStyle?: boolean;
  /** 自定义样式类名 */
  className?: string;
  /** 图片大小配置 */
  sizes?: string;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 是否显示文件名 */
  showFileName?: boolean;
  /** 文件名显示的最大行数 */
  nameLines?: number;
  /** 图标大小 */
  iconSize?: "sm" | "md" | "lg" | "xl";
  /** 背景样式 */
  background?: "muted" | "transparent" | "white" | "gray";
  /** 是否启用高级缩略图（视频帧提取、PDF预览等） */
  enableAdvancedThumbnail?: boolean;
}

/**
 * 图标大小映射
 */
const ICON_SIZE_MAP = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
  xl: "w-12 h-12"
} as const;

/**
 * 背景样式映射
 */
const BACKGROUND_MAP = {
  muted: "bg-muted/30",
  transparent: "bg-transparent",
  white: "bg-white",
  gray: "bg-gray-100 dark:bg-gray-800"
} as const;

/**
 * 文件缩略图组件
 */
export const FileThumbnail: React.FC<FileThumbnailProps> = ({
  name,
  type = "",
  previewUrl,
  fileUrl,
  avatarStyle = false,
  className,
  sizes = "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw",
  objectFit = "cover",
  showFileName = false,
  nameLines = 2,
  iconSize = "lg",
  background = "muted",
  enableAdvancedThumbnail = true
}) => {
  // 如果没有 fileUrl，只能依靠 type 进行判断
  const fileSource = type || fileUrl || "";
  const isImage = isImageType(fileSource);
  const isVideo = isVideoType(fileSource);
  const isRive = isRiveType(fileSource);
  const isPDF = isPDFType(fileSource);

  // 图片显示逻辑：
  // 1. 如果有 previewUrl，直接显示（适用于所有文件类型）
  // 2. 如果是图片类型且有 fileUrl，显示 fileUrl
  if (previewUrl) {
    return (
      <ImageThumbnail
        src={previewUrl}
        alt={name || ""}
        className={className}
        objectFit={objectFit}
        sizes={sizes}
        avatarStyle={avatarStyle}
      />
    );
  }

  if (isImage && fileUrl) {
    return (
      <ImageThumbnail
        src={fileUrl}
        alt={name || ""}
        className={className}
        objectFit={objectFit}
        sizes={sizes}
        avatarStyle={avatarStyle}
      />
    );
  }

  // 如果启用高级缩略图且有 fileUrl
  if (enableAdvancedThumbnail && fileUrl) {
    // 视频文件 - 生成视频缩略图
    if (isVideo) {
      return (
        <VideoThumbnail
          src={fileUrl}
          className={className}
          objectFit={objectFit}
          avatarStyle={avatarStyle}
        />
      );
    }

    // PDF文件 - 显示PDF缩略图
    if (isPDF) {
      return (
        <PDFThumbnail
          src={fileUrl}
          className={className}
          objectFit={objectFit}
          avatarStyle={avatarStyle}
        />
      );
    }

    // Rive 文件 - 显示 Rive 动画
    if (isRive) {
      return (
        <RiveThumbnail
          src={fileUrl}
          className={className}
          avatarStyle={avatarStyle}
        />
      );
    }
  }

  // 文件名行数限制类名
  const nameLimitClass = nameLines === 1
    ? "line-clamp-1"
    : nameLines === 2
    ? "line-clamp-2"
    : nameLines === 3
    ? "line-clamp-3"
    : "";

  // 显示文件类型图标和文件名
  return (
    <div
      className={cn(
        "w-full h-full flex flex-col items-center justify-center p-2",
        BACKGROUND_MAP[background],
        // 头像样式：圆形背景
        avatarStyle ? "rounded-full" : "",
        className
      )}
    >
      {/* 文件类型图标 */}
      <div className="mb-1 flex-shrink-0">
        {getFileTypeIcon(
          type,
          cn(ICON_SIZE_MAP[iconSize], "text-muted-foreground"),
          name ||
          (fileSource instanceof File
            ? fileSource.name
            : getFileNameFromUrl(fileSource))
        )}
      </div>

      {/* 文件名 - 可选显示 */}
      {showFileName && (
        <div
          className={cn(
            "text-muted-foreground text-xs text-center break-all leading-tight",
            nameLimitClass
          )}
          title={name} // 悬停时显示完整文件名
        >
          {name}
        </div>
      )}
    </div>
  );
};

/**
 * 预设样式的文件缩略图组件
 */

/**
 * 卡片样式缩略图（默认样式）
 */
export const FileThumbnailCard: React.FC<Omit<FileThumbnailProps, "background" | "iconSize">> = (props) => (
  <FileThumbnail {...props} background="muted" iconSize="lg" />
);

/**
 * 头像样式缩略图
 */
export const FileThumbnailAvatar: React.FC<Omit<FileThumbnailProps, "avatarStyle" | "background" | "showFileName">> = (props) => (
  <FileThumbnail {...props} avatarStyle={true} background="gray" showFileName={false} iconSize="md" />
);

/**
 * 紧凑样式缩略图（较小的图标，不显示文件名）
 */
export const FileThumbnailCompact: React.FC<Omit<FileThumbnailProps, "showFileName" | "iconSize">> = (props) => (
  <FileThumbnail {...props} showFileName={false} iconSize="md" />
);

/**
 * 列表样式缩略图（单行文件名）
 */
export const FileThumbnailList: React.FC<Omit<FileThumbnailProps, "nameLines" | "iconSize">> = (props) => (
  <FileThumbnail {...props} nameLines={1} iconSize="sm" />
);

/**
 * 高级预览缩略图（启用视频、PDF等高级缩略图功能）
 */
export const FileThumbnailAdvanced: React.FC<Omit<FileThumbnailProps, "enableAdvancedThumbnail">> = (props) => (
  <FileThumbnail {...props} enableAdvancedThumbnail={true} />
);

/**
 * 文件查看器组件
 *
 * 类似于 antd Image 组件的交互体验，结合了 FileThumbnail 和 FilePreviewModal 的功能
 */

"use client";

import { Eye } from "lucide-react";
import React, { useState, useCallback } from "react";

import { cn } from "@/lib/utils";

import { FilePreviewModal } from "./file-preview-modal";
import { FileThumbnail } from "./file-thumbnail";

import type { FileThumbnailProps } from "./file-thumbnail";
import type { ExtendedFileInfo } from "./types/file-info";

/**
 * 预定义尺寸映射
 */
const SIZE_CLASSES = {
  xs: "h-12 w-12",
  sm: "h-16 w-16",
  default: "h-24 w-24",
  lg: "h-32 w-32",
  xl: "h-40 w-40",
} as const;

/**
 * 边框样式映射
 */
const BORDER_STYLE_CLASSES = {
  dashed: "border-2 border-dashed",
  solid: "border-2 border-solid",
  none: "border-0",
} as const;

/**
 * 边框圆角样式映射
 */
const BORDER_RADIUS_CLASSES = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
} as const;

/**
 * 背景样式映射
 */
const BACKGROUND_CLASSES = {
  transparent: "bg-transparent",
  muted: "bg-muted/30",
  white: "bg-white",
  gray: "bg-gray-100 dark:bg-gray-800",
} as const;

/**
 * 文件查看器配置类型
 */
export interface FileViewerConfig {
  /** 预设大小 */
  size?: keyof typeof SIZE_CLASSES;
  /** 自定义宽度 */
  width?: string;
  /** 自定义高度 */
  height?: string;
  /** 边框样式 */
  borderStyle?: keyof typeof BORDER_STYLE_CLASSES;
  /** 边框圆角 */
  borderRadius?: keyof typeof BORDER_RADIUS_CLASSES;
  /** 背景样式 */
  background?: keyof typeof BACKGROUND_CLASSES;
  /** 自定义类名 */
  className?: string;
}

/**
 * 获取文件查看器的样式类名
 */
const getFileViewerClasses = (
  config: FileViewerConfig,
  avatarStyle: boolean
) => {
  const {
    size = "default",
    width,
    height,
    borderStyle = "none",
    borderRadius = "md",
    background = "transparent",
    className = "",
  } = config;

  // 大小样式 - 自定义尺寸优先
  const sizeClasses = width || height ? "" : SIZE_CLASSES[size];

  // 边框样式
  const borderClasses = BORDER_STYLE_CLASSES[borderStyle];

  // 圆角样式 - 头像模式时使用圆形
  const radiusClasses = avatarStyle
    ? BORDER_RADIUS_CLASSES.full
    : BORDER_RADIUS_CLASSES[borderRadius];

  // 背景样式
  const backgroundClasses = BACKGROUND_CLASSES[background];

  return {
    containerClasses: cn(
      "relative group",
      sizeClasses,
      borderClasses,
      radiusClasses,
      backgroundClasses,
      "overflow-hidden transition-all duration-200 ease-in-out",
      className
    ),
    customStyle: width || height
      ? {
          ...(width && { width }),
          ...(height && { height })
        }
      : undefined,
  };
};

/**
 * 文件查看器组件属性
 */
export interface FileViewerProps extends
  Omit<FileThumbnailProps, keyof ExtendedFileInfo | "className">,
  FileViewerConfig,
  ExtendedFileInfo {
  /** 是否显示预览功能 */
  preview?: boolean;
  /** 预览打开时的回调 */
  onPreviewOpen?: () => void;
  /** 预览关闭时的回调 */
  onPreviewClose?: () => void;
}

/**
 * 文件查看器组件
 */
export const FileViewer: React.FC<FileViewerProps> = ({
  name,
  type,
  previewUrl,
  fileUrl,
  title,
  preview = true,
  onPreviewOpen,
  onPreviewClose,
  // 配置选项
  size,
  width,
  height,
  borderStyle,
  borderRadius,
  background,
  className,
  // FileThumbnail 属性
  ...thumbnailProps
}) => {
  const [previewVisible, setPreviewVisible] = useState(false);

  // 获取样式类名
  const { containerClasses, customStyle } = getFileViewerClasses(
    { size, width, height, borderStyle, borderRadius, background, className },
    thumbnailProps.avatarStyle ?? false
  );

  // 打开预览
  const handlePreviewOpen = useCallback(() => {
    if (!preview) return;

    setPreviewVisible(true);
    onPreviewOpen?.();
  }, [preview, onPreviewOpen]);

  // 关闭预览
  const handlePreviewClose = useCallback(() => {
    setPreviewVisible(false);
    onPreviewClose?.();
  }, [onPreviewClose]);

  return (
    <>
      {/* 缩略图容器 */}
      <div
        className={containerClasses}
        style={customStyle}
      >
        {/* 文件缩略图 */}
        <div className="w-full h-full">
          <FileThumbnail
            name={name}
            type={type}
            previewUrl={previewUrl}
            fileUrl={fileUrl}
            {...thumbnailProps}
          />
        </div>

        {/* 悬停预览蒙板 */}
        {preview && (
          <div
            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer"
            onClick={handlePreviewOpen}
          >
            <Eye className="h-6 w-6 text-white hover:scale-110 transition-transform duration-200" />
          </div>
        )}
      </div>

      {/* 预览模态框 */}
      {preview && (
        <FilePreviewModal
          open={previewVisible}
          title={title}
          name={name}
          type={type}
          previewUrl={previewUrl}
          fileUrl={fileUrl}
          onClose={handlePreviewClose}
        />
      )}
    </>
  );
};

/**
 * 预设样式的文件查看器组件
 */

/**
 * 小尺寸文件查看器
 */
export const FileViewerSmall: React.FC<Omit<FileViewerProps, "size">> = (props) => (
  <FileViewer {...props} size="sm" />
);

/**
 * 默认尺寸文件查看器
 */
export const FileViewerDefault: React.FC<Omit<FileViewerProps, "size">> = (props) => (
  <FileViewer {...props} size="default" />
);

/**
 * 大尺寸文件查看器
 */
export const FileViewerLarge: React.FC<Omit<FileViewerProps, "size">> = (props) => (
  <FileViewer {...props} size="lg" />
);

/**
 * 超大尺寸文件查看器
 */
export const FileViewerExtraLarge: React.FC<Omit<FileViewerProps, "size">> = (props) => (
  <FileViewer {...props} size="xl" />
);

/**
 * 头像样式文件查看器（圆形）
 */
export const FileViewerAvatar: React.FC<Omit<FileViewerProps, "avatarStyle" | "borderRadius">> = (props) => (
  <FileViewer {...props} avatarStyle={true} borderRadius="full" />
);

/**
 * 卡片样式文件查看器（带边框和背景）
 */
export const FileViewerCard: React.FC<Omit<FileViewerProps, "borderStyle" | "background">> = (props) => (
  <FileViewer {...props} borderStyle="solid" background="muted" />
);

/**
 * 虚线边框文件查看器
 */
export const FileViewerDashed: React.FC<Omit<FileViewerProps, "borderStyle">> = (props) => (
  <FileViewer {...props} borderStyle="dashed" />
);

/**
 * 圆角文件查看器
 */
export const FileViewerRounded: React.FC<Omit<FileViewerProps, "borderRadius">> = (props) => (
  <FileViewer {...props} borderRadius="lg" />
);

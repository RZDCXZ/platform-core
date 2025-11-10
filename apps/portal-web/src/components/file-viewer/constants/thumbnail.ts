/**
 * 文件缩略图组件常量定义
 */

import type { ThumbnailOptions } from "@/lib/file/thumbnail/types";

/**
 * 图标大小映射
 */
export const ICON_SIZE_MAP = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
  xl: "w-12 h-12",
} as const;

/**
 * 背景样式映射
 */
export const BACKGROUND_MAP = {
  muted: "bg-muted",
  transparent: "bg-transparent",
  white: "bg-white",
  gray: "bg-gray-100 dark:bg-gray-800",
} as const;

/**
 * 圆角样式映射
 */
export const ROUNDED_MAP = {
  none: "rounded",
  default: "rounded",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

/**
 * 容器尺寸映射
 */
export const SIZE_MAP = {
  xs: "w-8 h-8", // 32px
  sm: "w-11 h-11", // 48px
  md: "w-16 h-16", // 64px
  lg: "w-24 h-24", // 96px
  xl: "w-32 h-32", // 128px
  "2xl": "w-40 h-40", // 160px
} as const;

/**
 * 默认缩略图选项
 */
export const DEFAULT_THUMBNAIL_OPTIONS: ThumbnailOptions = {
  quality: 0.8,
  maxWidth: 400,
  maxHeight: 400,
};

/**
 * 文件名行数映射
 */
export const NAME_LINES_MAP = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
} as const;

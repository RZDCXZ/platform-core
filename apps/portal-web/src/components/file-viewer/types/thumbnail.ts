/**
 * 文件缩略图组件类型定义
 */

import type { FileInfo } from "@/components/file-viewer/types/file-info";
import type { ThumbnailOptions } from "@/lib/file/thumbnail/types";

/**
 * 缩略图状态
 */
export type ThumbnailState = {
  /** 缩略图URL */
  url: string | null;
  /** 加载状态 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
};

/**
 * 显示内容类型
 */
export type DisplayContent = {
  type: "image" | "icon" | "loading" | "error" | "rive";
  src?: string;
  alt?: string;
};

/**
 * 自定义按钮配置
 */
export interface CustomButtonConfig {
  /** 按钮唯一标识符 */
  key: string;
  /** 按钮图标 (Lucide React 图标组件) */
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** 按钮标题（hover 时显示） */
  title: string;
  /** 点击事件处理函数 */
  onClick: (e: React.MouseEvent) => void;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件缩略图组件属性
 */
export interface FileThumbnailProps extends FileInfo {
  /** 容器尺寸 */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  /** 圆角样式 */
  rounded?: "default" | "sm" | "md" | "lg" | "xl" | "full" | "none";
  /** 自定义样式类名 */
  className?: string;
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
  /** 缩略图生成选项 */
  thumbnailOptions?: ThumbnailOptions;
  /** 是否启用缩略图生成（关闭时仅显示图标） */
  enableThumbnail?: boolean;
  /** 是否显示错误状态 */
  showErrorState?: boolean;
  /** 是否启用预览功能 */
  enablePreview?: boolean;
  /** 预览按钮标题 */
  previewTitle?: string;
  /** 自定义按钮配置 */
  buttons?: CustomButtonConfig[];
  /** 自定义按钮布局方式 */
  buttonsLayout?: "horizontal" | "vertical" | "grid";
  /** 缩略图生成失败时的回调 */
  onThumbnailError?: (error: string) => void;
  /** 缩略图生成成功时的回调 */
  onThumbnailGenerated?: (url: string) => void;
  /** 预览打开时的回调 */
  onPreviewOpen?: () => void;
  /** 预览关闭时的回调 */
  onPreviewClose?: () => void;

  // Rive 特定配置
  /** Rive 动画配置 */
  riveOptions?: {
    /** 是否自动播放 Rive 动画 */
    autoplay?: boolean;
    /** Rive 状态机配置 */
    stateMachines?: string[];
    /** Rive 加载失败时的回调 */
    onRiveError?: (error: string) => void;
    /** Rive 加载成功时的回调 */
    onRiveLoaded?: () => void;
  };
}

/**
 * 文件缩略图组件类型定义
 */

import type { FileInfo } from "./file-info";

/**
 * 缩略图状态枚举
 */
export enum ThumbnailState {
  /** 加载中 */
  LOADING = "loading",
  /** 加载成功 */
  SUCCESS = "success",
  /** 加载失败 */
  ERROR = "error"
}

/**
 * 统一的缩略图基础属性接口
 */
export interface BaseThumbnailProps extends Partial<FileInfo> {
  /** 文件源：URL字符串或File对象 */
  src: string | File;
  /** 自定义样式类名 */
  className?: string;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 图片大小配置 */
  sizes?: string;
  /** 是否使用头像样式（圆形） */
  avatarStyle?: boolean;
}

/**
 * 基础缩略图容器组件属性
 */
export interface BaseThumbnailContainerProps extends Omit<BaseThumbnailProps, "src"> {
  /** 当前缩略图状态 */
  state: ThumbnailState;
  /** 错误信息 */
  error?: string | null;
  /** 成功时渲染的内容 */
  children: React.ReactNode;
  /** 自定义加载组件 */
  loadingComponent?: React.ReactNode;
  /** 自定义错误组件 */
  errorComponent?: React.ReactNode;
}

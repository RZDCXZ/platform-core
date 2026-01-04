/**
 * 文件预览组件类型定义
 */

import type { ExtendedFileInfo } from "./file-info";

/**
 * 预览组件状态枚举
 */
export enum PreviewState {
  /** 加载中 */
  LOADING = "loading",
  /** 加载成功 */
  SUCCESS = "success",
  /** 加载失败 */
  ERROR = "error",
}

/** 预览组件配置项 */
type PreviewItem = { options?: Record<string, unknown>; className?: string };

/**
 * 预览组件配置（按文件类型分组）
 */
export interface PreviewConfig {
  video?: PreviewItem;
  image?: PreviewItem;
  pdf?: PreviewItem;
  audio?: PreviewItem;
  rive?: PreviewItem;
  text?: PreviewItem;
}

/**
 * 统一的文件预览属性接口
 * Modal 和 Container 共享相同的参数接口
 */
export interface FilePreviewProps extends ExtendedFileInfo {
  /** 自定义样式类名 */
  className?: string;
  /** 背景样式 */
  background?: "white" | "black" | "transparent" | "muted";
  /** 预览组件配置（按类型分组，每个类型包含 options 和 className） */
  previewConfig?: PreviewConfig;
}

/**
 * 模态框文件预览组件属性
 */
export interface FilePreviewModalProps extends FilePreviewProps {
  /** 是否打开模态框 */
  open: boolean;
  /** 关闭回调函数 */
  onClose?: () => void;
}

/**
 * 各个类型预览组件的基础属性（纯渲染组件）
 */
export interface BasePreviewComponentProps {
  /** 文件源：URL字符串或File对象 */
  src: string | File;
  /** 文件名称 */
  name?: string;
  /** 自定义样式类名 */
  className?: string;
  /** 错误处理回调 */
  onError?: (error: string) => void;
}

/**
 * 图片预览组件属性
 */
export interface ImagePreviewComponentProps extends BasePreviewComponentProps {
  /** 图片替代文本 */
  alt: string;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 图片大小配置 */
  sizes?: string;
}

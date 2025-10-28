/**
 * 文件预览组件类型定义
 */

import type { ExtendedFileInfo } from "./file-info";

/**
 * 统一的预览组件基础属性接口
 */
export interface BasePreviewProps extends Partial<ExtendedFileInfo> {
  /** 文件源：URL字符串或File对象 */
  src: string | File;
  /** 自定义样式类名 */
  className?: string;
  /** 背景样式 */
  background?: "white" | "black" | "transparent" | "muted";
}

/**
 * 预览组件状态枚举
 */
export enum PreviewState {
  /** 加载中 */
  LOADING = "loading",
  /** 加载成功 */
  SUCCESS = "success",
  /** 加载失败 */
  ERROR = "error"
}

/**
 * 文件预览组件基础属性
 */
export interface FilePreviewProps extends ExtendedFileInfo {
  /** 自定义样式类名 */
  className?: string;
  /** 背景样式 */
  background?: "white" | "black" | "transparent" | "muted";
  /** 关闭回调函数 */
  onClose?: () => void;
}

/**
 * 模态框文件预览组件属性
 */
export interface FilePreviewModalProps extends FilePreviewProps {
  /** 是否打开模态框 */
  open: boolean;
  /** 模态框标题 */
  title?: string;
}

/**
 * 全屏文件预览组件属性
 */
export interface FilePreviewFullscreenProps extends FilePreviewProps {
  /** 是否全屏显示 */
  fullscreen: boolean;
}

/**
 * 基础预览容器组件属性
 */
export interface BasePreviewContainerProps extends Omit<BasePreviewProps, "src"> {
  /** 当前预览状态 */
  state: PreviewState;
  /** 错误信息 */
  error?: string | null;
  /** 成功时渲染的内容 */
  children: React.ReactNode;
  /** 自定义加载组件 */
  loadingComponent?: React.ReactNode;
  /** 自定义错误组件 */
  errorComponent?: React.ReactNode;
  /** 自定义加载文本 */
  loadingText?: string;
  /** 自定义错误文本 */
  errorText?: string;
}

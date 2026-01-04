/**
 * 上传组件属性接口定义
 */

import type { AcceptType } from "./base";
import type {
  UploaderLayoutConfig,
  UploadConfig,
  UploadContextOptions,
} from "./config";
import type { UploadButtonProps } from "@rpldy/upload-button";

/**
 * 主上传组件属性接口
 * 按职责分组，提供更清晰的配置结构
 * 顶层参数确保唯一性，内部配置按需分发
 */
export interface UploaderProps {
  /** 自定义样式类名 */
  className?: string;

  // === 顶层唯一参数（避免重复定义）===
  /** 是否支持多文件上传 */
  multiple?: boolean;
  /** 最大上传文件数 */
  maxFiles?: number;
  /** 接受的文件类型 */
  accept?: AcceptType;
  /** 最大文件大小（字节） */
  maxFileSize?: number;
  /** 最小文件大小（字节） */
  minFileSize?: number;
  /** 是否为只读模式 */
  readonly?: boolean;

  // === 分组配置 ===
  /** 布局配置 - 控制组件的UI展现形式 */
  layout?: UploaderLayoutConfig;
  /** 上传配置 - 控制上传行为和服务器交互 */
  upload?: UploadConfig;
  /** 上下文配置 - 控制组件状态和交互逻辑 */
  context?: UploadContextOptions;
}
/**
 * 按钮选择器属性
 */
export interface ButtonSelectorProps extends UploadButtonProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 拖拽选择器属性
 */
export interface DragDropSelectorProps {
  /** 自定义样式类名 */
  className?: string;
  /** 子组件 */
  children?: React.ReactNode;
}

/**
 * 媒体选择器属性
 */
export interface MediaSelectorProps {
  /** 自定义样式类名 */
  className?: string;
}
/**
 * 文件列表文本属性
 */
export interface FileListTextProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件列表媒体属性
 */
export interface FileListMediaProps {
  /** 自定义样式类名 */
  className?: string;
}
/**
 * 文件项文本组件属性
 */
export interface FileItemTextProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件项媒体组件属性
 */
export interface FileItemMediaProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件项网格组件属性
 */
export interface FileItemGridProps {
  /** 自定义样式类名 */
  className?: string;
}

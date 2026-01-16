/**
 * 上传组件配置类型定义
 */

import type {
  FileValidator,
  InitialFileInfo,
  UploadCallbacks,
  UploadFileInfo,
} from "./base";
import type { FileProcessorConfig } from "./processors";

/**
 * 上传配置 - 专门负责服务器交互相关的配置
 */
export interface UploadConfig {
  /** 上传服务器 URL */
  uploadUrl?: string;
  /** 文件字段名，默认为 'file' */
  fileFieldName?: string;
  /** 上传目录 */
  uploadDir?: string;
  /** 是否自动上传 */
  autoUpload?: boolean;
  /** 调试模式 */
  debug?: boolean;
}

/**
 * 自定义文件输入组件的回调函数类型
 */
export type FileInputCallback = (files: (string | InitialFileInfo)[]) => void;

/**
 * 自定义文件输入组件属性
 */
export interface CustomFileInputProps {
  /** 文件操作回调函数 - 根据上下文可能是添加或替换操作 */
  onFilesChange: FileInputCallback;
  /** 关闭组件回调函数 */
  onClose: () => void;
  /** 当前文件信息（可选，仅在编辑模式下提供） */
  currentFile?: UploadFileInfo;
  /** 操作模式：添加新文件或更新现有文件 */
  mode: "add" | "update";
}

/**
 * 自定义输入组件配置项
 */
export interface CustomInputConfig {
  /** 唯一标识符 */
  key: string;
  /** 显示文本 */
  label: string;
  /** 图标组件 */
  icon: React.ReactNode;
  /** 自定义输入组件 */
  component: React.ComponentType<CustomFileInputProps>;
  /** 挂载位置：在选择器、文件项还是两个地方都挂载，默认为 "both" */
  location?: "selector" | "item" | "both";
}

/**
 * 上传上下文配置 - 专门负择文件校验、回调和状态管理
 */
export interface UploadContextOptions {
  /** 回调函数 */
  callbacks?: UploadCallbacks;
  /** 初始文件列表 (已上传的文件，可以是 URL 字符串数组或文件信息对象数组) */
  initialFiles?: (string | InitialFileInfo)[];
  /** 文件校验函数 */
  validator?: FileValidator;
  /** 文件处理器配置 */
  processorConfig?: FileProcessorConfig;
}

/**
 * 选择器基础配置
 */
export interface BaseSelectorConfig {
  /** 自定义类名 */
  className?: string;
}

/**
 * 按钮选择器配置
 */
export interface ButtonSelectorConfig extends BaseSelectorConfig {
  /** 按钮文本 */
  text?: string;
  /** 提示文字 */
  help?: string;
  /** 是否显示图标 */
  showIcon?: boolean;
  /** 自定义图标 */
  icon?: React.ReactNode;
  /** 按钮变体 */
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  /** 按钮大小 */
  size?: "default" | "sm" | "lg" | "icon";
}

/**
 * 拖拽选择器配置
 */
export interface DragDropSelectorConfig extends BaseSelectorConfig {
  /** 是否显示拖拽提示 */
  showDropText?: boolean;
  /** 自定义拖拽提示文本 */
  dropText?: string;
  /** 自定义占位内容 */
  placeholder?: React.ReactNode;
  /** 点击选择按钮文本 */
  clickButtonText?: string;
  /** 是否显示点击选择按钮 */
  showClickButton?: boolean;
  /** 是否显示文件列表 */
  showFileList?: boolean;
  /** 是否显示空状态 */
  showEmptyState?: boolean;
  /** 空状态提示文本 */
  emptyStateText?: string;
  /** 自定义空状态内容 */
  emptyStateContent?: React.ReactNode;
}

/**
 * 媒体选择器配置
 */
export interface MediaSelectorConfig extends BaseSelectorConfig {
  /** 卡片大小 */
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  /** 自定义宽度 - 优先级高于 size */
  width?: string;
  /** 自定义高度 - 优先级高于 size */
  height?: string;
  /** 边框样式 */
  borderStyle?: "dashed" | "solid" | "none";
  /** 边框圆角 */
  borderRadius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** 背景样式 */
  background?: "muted" | "transparent" | "white" | "gray";
  /** 自定义类名 */
  className?: string;
}

/**
 * 选择器配置联合类型
 */
export interface SelectorConfigs {
  button?: ButtonSelectorConfig;
  dragDrop?: DragDropSelectorConfig;
  media?: MediaSelectorConfig;
}

/**
 * 文件列表基础配置
 */
export interface BaseFileListConfig {
  /** 是否显示空状态 */
  showEmptyState?: boolean;
  /** 空状态提示文本 */
  emptyStateText?: string;
  /** 自定义空状态内容 */
  emptyStateContent?: React.ReactNode;
  /** 自定义类名 */
  className?: string;
}

/**
 * 文件列表文本配置
 * 目前等同于基础配置，预留扩展空间
 */
export type FileListTextConfig = BaseFileListConfig;

/**
 * 文件列表媒体配置
 */
export interface FileListMediaConfig extends BaseFileListConfig {
  /** 卡片间距 */
  gap?: "sm" | "md" | "lg";
}

/**
 * 文件项媒体配置
 */
export interface FileItemMediaConfig {
  /** 卡片大小 */
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  /** 自定义宽度 - 优先级高于 size */
  width?: string;
  /** 自定义高度 - 优先级高于 size */
  height?: string;
  /** 边框样式 */
  borderStyle?: "dashed" | "solid" | "none";
  /** 边框圆角 */
  borderRadius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** 背景样式 */
  background?: "muted" | "transparent" | "white" | "gray";
  /** 自定义类名 */
  className?: string;
  /** 错误信息容器自定义类名 */
  errorClassName?: string;
}

/**
 * 列表组件配置联合类型
 */
export interface ListConfigs {
  fileListText?: FileListTextConfig;
  fileListMedia?: FileListMediaConfig;
  fileItemMedia?: FileItemMediaConfig;
}
/**
 * 上传组件布局配置 - 专门负责UI展现和交互方式
 */
export interface UploaderLayoutConfig {
  /** 文件选择交互方式 */
  selector?: import("./base").SelectorType;
  /** 文件列表展示方式 */
  listType?: import("./base").ListType;
  /** 是否显示文件列表 */
  showList?: boolean;
  /** 选择器配置 */
  selectorConfigs?: SelectorConfigs;
  /** 列表组件配置 */
  listConfigs?: ListConfigs;
  /** 自定义输入组件配置列表 */
  customInputs?: CustomInputConfig[];
  /** 是否使用头像样式（圆形样式，类似Ant Design头像上传） */
  avatarStyle?: boolean;
  /** 是否为只读模式 */
  readonly?: boolean;
  /** 是否启用 URL 选择器 */
  enableUrlSelector?: boolean;
  /** 是否允许删除 */
  enableDelete?: boolean;
}

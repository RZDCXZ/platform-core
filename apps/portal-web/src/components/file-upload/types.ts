import type { FILE_STATES } from "@rpldy/uploady";
import type { JSX } from "react";

export interface UploadResponse {
  success: boolean;
  data?: {
    name: string;
    key: string;
    url: string;
    hash?: string;
  } | null;
  error?: {
    code: string;
    message: string;
  };
}

export interface UploadFile {
  name?: string;
  nameWithoutExtension?: string;
  url: string;
  mimeType?: string;
  extension?: string;
  size?: number;
  hash?: string;
}
export interface Upload {
  name: string;
  progress: number[];
  url?: string;
  error?: UploadResponse["error"];
  success?: UploadResponse["success"];
  state: FILE_STATES;
  mimeType?: string;
  extension?: string;
  size?: number;
  nameWithoutExtension?: string;
  hash?: string;
}

export type UploadsState = Record<string, Upload>;

export type UploadMode = "button" | "drag" | "media";
export type ListType = "file" | "media";

export interface UploadMediaCustomAction {
  label: string;
  icon: JSX.Element;
  onClick: (appendToList?: (url: string[], download?: boolean) => void) => void;
}

/**
 * 插件上下文 - 提供给插件的能力接口
 */
export interface PluginContext {
  /** 添加文件到上传列表 */
  appendFiles: (files: (string | UploadFile)[]) => Promise<void>;
  /** 当前文件列表 */
  currentFiles: UploadFile[];
}

/**
 * 插件菜单项
 */
export interface PluginAction {
  /** 菜单名称 */
  name?: string;
  /** 菜单项显示名称 */
  label: string;
  /** 菜单项图标 */
  icon: JSX.Element;
  /** 显示顺序，数字越小越靠前，默认为 999 */
  displayOrder?: number;
  /** 显示条件 - 返回 true 时显示此菜单项 */
  shouldShow?: (context: PluginContext) => boolean;
  /** 执行菜单项操作 */
  execute(context: PluginContext): void;
}

/**
 * 插件接口
 */
export interface Plugin {
  /** 插件名称 */
  name?: string;
  /** 插件菜单项 */
  actions: PluginAction[];
  /** 上传完成钩子 */
  onUploadDone?: (files: UploadFile[]) => void | Promise<void>;
}

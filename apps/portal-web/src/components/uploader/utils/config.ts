/**
 * 配置转换工具
 *
 * 提供上传组件配置参数的转换和标准化功能。
 */

import { TusUploadyProps } from "@rpldy/tus-uploady";

import type {
  UploadConfig,
  ButtonSelectorConfig,
  DragDropSelectorConfig,
  MediaSelectorConfig,
  FileListTextConfig,
  FileListMediaConfig,
  FileItemMediaConfig,
  UploaderLayoutConfig,
  UploadContextOptions,
  UploaderProps,
} from "@/components/uploader/types";

import { normalizeAcceptType } from "./types";

/**
 * 将配置转换为标准 UploadyProps
 * @param normalizedConfig 标准化后的配置
 * @returns 转换后的 UploadyProps 对象
 */
export const convertToUploadyProps = (
  normalizedConfig: NormalizedUploaderConfig,
): TusUploadyProps => {
  const { uploadConfig, multiple, accept } = normalizedConfig;

  return {
    // 上传目标配置
    destination: {
      url: uploadConfig.uploadUrl,
      filesParamName: uploadConfig.fileFieldName || "file",
      params: {
        dir: uploadConfig.uploadDir,
      },
    },
    // 文件限制配置 - 从顶层参数获取
    multiple,
    // 文件类型限制 - 从顶层参数获取
    accept: normalizeAcceptType(accept),
    // 上传行为配置
    autoUpload: uploadConfig.autoUpload ?? true,
    // 高级配置
    debug: uploadConfig.debug,
  };
};

/**
 * 深度合并配置对象，处理 React.ReactNode 类型的特殊情况
 * @param defaultConfig 默认配置
 * @param userConfig 用户配置
 * @returns 合并后的配置
 */
export const mergeConfig = <
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持任意配置对象类型
  T extends Record<string, any>,
>(
  defaultConfig: T,
  userConfig: Partial<T> = {},
): T => {
  const result = { ...defaultConfig };

  for (const key in userConfig) {
    if (Object.prototype.hasOwnProperty.call(userConfig, key)) {
      const userValue = userConfig[key];
      const defaultValue = defaultConfig[key];

      // 对于 null 或 undefined 的用户值，需要特殊处理
      // 在 React.ReactNode 类型的字段中，null 是有意义的值（表示不显示）
      if (
        userValue !== undefined &&
        (userValue !== null ||
          key.includes("Content") ||
          key.includes("placeholder") ||
          key.includes("icon"))
      ) {
        // 如果默认值和用户值都是对象且不是 React 元素，递归合并
        if (
          defaultValue &&
          typeof defaultValue === "object" &&
          userValue &&
          typeof userValue === "object" &&
          !isReactElement(defaultValue) &&
          !isReactElement(userValue) &&
          !Array.isArray(defaultValue) &&
          !Array.isArray(userValue)
        ) {
          result[key] = mergeConfig(defaultValue, userValue);
        } else {
          // 否则直接使用用户值
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型安全已在上层条件中检查
          result[key] = userValue as any;
        }
      }
    }
  }

  return result;
};

/**
 * 检查值是否为 React 元素
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- React 元素检查需要接受任意类型
const isReactElement = (value: any): boolean => {
  return (
    value &&
    typeof value === "object" &&
    "$$typeof" in value &&
    "type" in value
  );
};

/**
 * 合并按钮配置
 */
export const mergeButtonConfig = (
  defaultConfig: Required<ButtonSelectorConfig>,
  userConfig: ButtonSelectorConfig = {},
): Required<ButtonSelectorConfig> => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 合并拖拽选择器配置
 */
export const mergeDragDropConfig = (
  defaultConfig: Required<
    Omit<DragDropSelectorConfig, "placeholder" | "emptyStateContent">
  > & {
    placeholder: React.ReactNode;
    emptyStateContent: React.ReactNode;
  },
  userConfig: DragDropSelectorConfig = {},
): Required<
  Omit<DragDropSelectorConfig, "placeholder" | "emptyStateContent">
> & {
  placeholder: React.ReactNode;
  emptyStateContent: React.ReactNode;
} => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 合并媒体选择器配置
 */
export const mergeMediaSelectorConfig = (
  defaultConfig: Required<MediaSelectorConfig>,
  userConfig: MediaSelectorConfig = {},
): Required<MediaSelectorConfig> => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 合并文件列表文本配置
 */
export const mergeFileListTextConfig = (
  defaultConfig: Required<
    Omit<FileListTextConfig, "emptyStateContent">
  > & {
    emptyStateContent: React.ReactNode;
  },
  userConfig: FileListTextConfig = {},
): Required<
  Omit<FileListTextConfig, "emptyStateContent">
> & {
  emptyStateContent: React.ReactNode;
} => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 合并文件列表媒体配置
 */
export const mergeFileListMediaConfig = (
  defaultConfig: Required<
    Omit<FileListMediaConfig, "emptyStateContent">
  > & {
    emptyStateContent: React.ReactNode;
  },
  userConfig: FileListMediaConfig = {},
): Required<
  Omit<FileListMediaConfig, "emptyStateContent">
> & {
  emptyStateContent: React.ReactNode;
} => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 合并文件项媒体配置
 */
export const mergeFileItemMediaConfig = (
  defaultConfig: Required<FileItemMediaConfig>,
  userConfig: FileItemMediaConfig = {},
): Required<FileItemMediaConfig> => {
  return mergeConfig(defaultConfig, userConfig);
};

/**
 * 标准化后的配置结构
 */
export interface NormalizedUploaderConfig {
  layoutConfig: UploaderLayoutConfig;
  uploadConfig: UploadConfig;
  contextConfig: UploadContextOptions;
  className?: string;
  // 顶层参数，用于内部逻辑分发
  multiple: boolean;
  maxFiles: number;
  accept?: import("../types/base").AcceptType;
  maxFileSize?: number;
  minFileSize?: number;
  readonly: boolean;
}

/**
 * 标准化上传组件属性
 * 将分组式属性转换为标准的配置对象，提供默认值
 * 顶层参数会被分发到相应的内部配置中
 */
export const normalizeUploaderProps = (
  props: UploaderProps,
): NormalizedUploaderConfig => {
  const {
    className,
    layout = {},
    upload = {},
    context = {},
    // 顶层唯一参数
    multiple = false,
    maxFiles = 1,
    accept,
    maxFileSize,
    minFileSize,
    readonly = false,
  } = props;

  // 构建布局配置 - 只负责UI展现，从顶层参数获取multiple和maxFiles用于内部逻辑
  const layoutConfig: UploaderLayoutConfig = {
    selector: "button",
    listType: "text-list",
    showList: true,
    readonly,
    ...layout,
  };

  // 构建上传配置 - 只负责服务器交互
  const uploadConfig: UploadConfig = {
    uploadUrl: "/api/tus-upload-v2",
    ...upload,
  };

  // 构建上下文配置 - 只负责校验、回调和状态管理，从顶层参数获取校验相关参数
  const contextConfig: UploadContextOptions = {
    ...context,
  };

  return {
    layoutConfig,
    uploadConfig,
    contextConfig,
    className,
    // 保留顶层参数供内部使用
    multiple,
    maxFiles: multiple ? Infinity : maxFiles,
    accept,
    maxFileSize,
    minFileSize,
    readonly,
  };
};

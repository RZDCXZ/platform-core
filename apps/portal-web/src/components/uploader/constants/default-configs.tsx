import { Link } from "lucide-react";

import { UrlInput } from "@/components/uploader/components";
import type {
  ButtonSelectorConfig,
  DragDropSelectorConfig,
  MediaSelectorConfig,
  FileListTextConfig,
  FileListMediaConfig,
  FileItemMediaConfig,
} from "@/components/uploader/types";

/**
 * 按钮选择器默认配置
 */
export const DEFAULT_BUTTON_CONFIG: Required<ButtonSelectorConfig> = {
  text: "选择文件",
  help: "",
  icon: null,
  showIcon: true,
  variant: "default" as const,
  size: "default" as const,
  className: "",
};

/**
 * 拖拽选择器默认配置
 */
export const DEFAULT_DRAG_DROP_CONFIG: Required<
  Omit<DragDropSelectorConfig, "placeholder" | "emptyStateContent">
> & {
  placeholder: React.ReactNode;
  emptyStateContent: React.ReactNode;
} = {
  showDropText: true,
  dropText: "拖拽文件到此处上传",
  placeholder: null as React.ReactNode,
  className: "",
  clickButtonText: "浏览",
  showClickButton: true,
  showFileList: false,
  showEmptyState: true,
  emptyStateText: "拖拽文件到此处或点击选择文件",
  emptyStateContent: null as React.ReactNode,
};

/**
 * 媒体选择器默认配置
 */
export const DEFAULT_MEDIA_SELECTOR_CONFIG: Required<
  MediaSelectorConfig
> = {
  size: "default" as const,
  width: "",
  height: "",
  borderStyle: "none" as const,
  borderRadius: "lg" as const,
  background: "gray" as const,
  className: "",
};

/**
 * 默认 URL 输入组件配置
 */
export const DEFAULT_URL_INPUT_CONFIG = {
  key: "url-input",
  label: "URL",
  icon: <Link className="h-4 w-4" />,
  component: UrlInput,
  location: "both" as const,
};

/**
 * 文件列表文本默认配置
 */
export const DEFAULT_FILE_LIST_TEXT_CONFIG: Required<
  Omit<FileListTextConfig, "emptyStateContent">
> & {
  emptyStateContent: React.ReactNode;
} = {
  showEmptyState: false,
  emptyStateText: "暂无文件",
  emptyStateContent: null as React.ReactNode,
  className: "",
};

/**
 * 文件列表媒体默认配置
 */
export const DEFAULT_FILE_LIST_MEDIA_CONFIG: Required<
  Omit<FileListMediaConfig, "emptyStateContent">
> & {
  emptyStateContent: React.ReactNode;
} = {
  gap: "md" as const,
  showEmptyState: false,
  emptyStateText: "暂无文件",
  emptyStateContent: null as React.ReactNode,
  className: "",
};

/**
 * 文件项媒体默认配置
 */
export const DEFAULT_FILE_ITEM_MEDIA_CONFIG: Required<
  FileItemMediaConfig
> = {
  size: "default" as const,
  width: "",
  height: "",
  borderStyle: "none" as const,
  borderRadius: "lg" as const,
  background: "gray" as const,
  className: "",
  errorClassName: "",
};

/**
 * 所有默认配置的集合
 */
export const DEFAULT_CONFIGS = {
  button: DEFAULT_BUTTON_CONFIG,
  dragDrop: DEFAULT_DRAG_DROP_CONFIG,
  media: DEFAULT_MEDIA_SELECTOR_CONFIG,
  fileListText: DEFAULT_FILE_LIST_TEXT_CONFIG,
  fileListMedia: DEFAULT_FILE_LIST_MEDIA_CONFIG,
  fileItemMedia: DEFAULT_FILE_ITEM_MEDIA_CONFIG,
} as const;

/**
 * Hook 相关类型定义
 */

import type {
  InitialFileInfo,
  ListType,
  SelectorType,
  UploadFileInfo,
} from "./base";
import type {
  ButtonSelectorConfig,
  CustomInputConfig,
  DragDropSelectorConfig,
  FileItemMediaConfig,
  FileListMediaConfig,
  FileListTextConfig,
  MediaSelectorConfig,
} from "./config";

/**
 * 扩展的上传上下文状态
 */
export interface ExtendedUploadContextState {
  /** 上传文件列表 */
  files: UploadFileInfo[];
  /** 是否正在上传 */
  uploading: boolean;
  /** 清空文件列表 */
  clearFiles: () => void;
  /** 移除文件 */
  removeFile: (id: string) => void;
  /** 重试上传 */
  retryUpload: (id: string) => void;
  /** 获取文件信息 */
  getFileInfo: (id: string) => UploadFileInfo | undefined;
  /** 添加 URL 文件，可选择是否触发回调和是否更新现有文件 */
  addFileAdvanced: (
    fileData: string | InitialFileInfo,
    update?: boolean,
    shouldCallback?: boolean,
  ) => UploadFileInfo;
  /** 显示文件选择器进行文件替换 */
  showFileUploadForReplace: (targetFileId: string) => void;
}
/**
 * 布局配置 Hook 的状态类型
 */
export interface LayoutState {
  /** 当前选择器类型 */
  currentSelector: SelectorType;
  /** 当前列表类型 */
  currentListType: ListType;
  /** 按钮选择器配置 */
  buttonConfig: Required<ButtonSelectorConfig>;
  /** 拖拽选择器配置 */
  dragDropConfig: Omit<
    Required<DragDropSelectorConfig>,
    "placeholder" | "emptyStateContent"
  > & {
    placeholder: React.ReactNode;
    emptyStateContent: React.ReactNode;
  };
  /** 媒体选择器配置 */
  mediaSelectorConfig: Required<MediaSelectorConfig>;
  /** 文件列表文本配置 */
  fileListTextConfig: Omit<
    Required<FileListTextConfig>,
    "emptyStateContent"
  > & {
    emptyStateContent: React.ReactNode;
  };
  /** 文件列表媒体配置 */
  fileListMediaConfig: Omit<
    Required<FileListMediaConfig>,
    "emptyStateContent"
  > & {
    emptyStateContent: React.ReactNode;
  };
  /** 文件项媒体配置 */
  fileItemMediaConfig: Required<FileItemMediaConfig>;
  /** 自定义输入组件配置列表 */
  customInputs: CustomInputConfig[];
  /** 用于选择器的自定义输入组件配置列表 */
  selectorCustomInputs: CustomInputConfig[];
  /** 用于文件项的自定义输入组件配置列表 */
  itemCustomInputs: CustomInputConfig[];

  /** 是否显示选择器 */
  showSelector?: boolean;
  /** 是否支持多文件上传 */
  multiple?: boolean;
  /** 是否使用头像样式（圆形样式，类似Ant Design头像上传） */
  avatarStyle?: boolean;
  /** 是否为只读模式 */
  readonly?: boolean;
  /** 是否允许删除 */
  enableDelete?: boolean;
}
/**
 * 上传 Provider 属性类型
 */
export interface UploadProviderProps {
  children: React.ReactNode;
}

/**
 * 布局 Provider 属性类型
 */
export interface LayoutProviderProps {
  children: React.ReactNode;
}

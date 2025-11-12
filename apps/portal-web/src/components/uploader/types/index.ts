/**
 * 上传组件类型定义统一导出
 */

export type {
  SelectorType,
  ListType,
  AcceptType,
  FileValidator,
  UploadFileInfo,
  UploadResult,
  InitialFileInfo,
  FileValidationResult,
  UploadCallbacks,
} from "./base";

export { FileUploadStatus, FileTypeAlias } from "./base";

export type {
  UploadConfig,
  UploadContextOptions,
  BaseSelectorConfig,
  ButtonSelectorConfig,
  DragDropSelectorConfig,
  MediaSelectorConfig,
  SelectorConfigs,
  BaseFileListConfig,
  FileListTextConfig,
  FileListMediaConfig,
  FileItemMediaConfig,
  ListConfigs,
  UploaderLayoutConfig,
  FileInputCallback,
  CustomFileInputProps,
  CustomInputConfig,
} from "./config";

// 组件属性类型
export type {
  UploaderProps,
  ButtonSelectorProps,
  DragDropSelectorProps,
  MediaSelectorProps,
  FileListTextProps,
  FileListMediaProps,
  FileItemTextProps,
  FileItemMediaProps,
  FileItemGridProps,
} from "./components";

export type {
  ExtendedUploadContextState,
  LayoutState,
  UploadProviderProps,
  LayoutProviderProps,
} from "./hooks";

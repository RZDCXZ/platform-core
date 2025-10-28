// 通用文件缩略图组件（包含所有预设样式）
export {
  FileThumbnail,
  FileThumbnailCard,
  FileThumbnailAvatar,
  FileThumbnailCompact,
  FileThumbnailList,
  FileThumbnailAdvanced
} from "./file-thumbnail";
export type { FileThumbnailProps } from "./file-thumbnail";

export type { FilePreviewModalProps } from "./types/preview";
export { FilePreviewModal } from "./file-preview-modal";

// 通用文件信息类型
export type { FileInfo, ExtendedFileInfo } from "./types/file-info";

// 文件查看器组件（集成缩略图和预览功能）
export {
  FileViewer,
  FileViewerSmall,
  FileViewerDefault,
  FileViewerLarge,
  FileViewerExtraLarge,
  FileViewerAvatar,
  FileViewerCard,
  FileViewerDashed,
  FileViewerRounded
} from "./file-viewer";
export type { FileViewerProps, FileViewerConfig } from "./file-viewer";

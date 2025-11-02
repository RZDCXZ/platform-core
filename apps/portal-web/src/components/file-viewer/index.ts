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

// 第二版文件缩略图组件（基于 generateThumbnail）
export {
  FileThumbnailV2,
  FileThumbnailV2Card,
  FileThumbnailV2Avatar,
  FileThumbnailV2Compact,
  FileThumbnailV2List,
  FileThumbnailV2Rounded,
  FileThumbnailV2WithError,
  FileThumbnailV2Small,
  FileThumbnailV2Medium,
  FileThumbnailV2Large,
  FileThumbnailV2ExtraLarge,
  FileThumbnailV2WithPreview,
  FileThumbnailV2LargeWithPreview,
  FileThumbnailV2HQ,
  FileThumbnailV2Fast,
  FileThumbnailV2Video,
  FileThumbnailV2PDF,
  FileThumbnailV2Image,
  FileThumbnailV2WithActions,
  FileThumbnailV2WithEdit,
  // createPreviewButton, // 已废弃，请使用组件的内置预览功能
} from "./file-thumbnail-v2";
export type { FileThumbnailV2Props } from "./file-thumbnail-v2";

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

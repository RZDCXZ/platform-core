/**
 * 文件预览组件导出
 */

// 通用基础组件和 Hook
export { BaseThumbnailContainer } from "./base-thumbnail-container";
export type {
  BaseThumbnailContainerProps,
  BaseThumbnailProps,
  ThumbnailState
} from "@/components/file-viewer/types/thumbnail";

export { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";

// 具体类型的缩略图组件
export { ImageThumbnail } from "./image-thumbnail";
export type { ImageThumbnailProps } from "./image-thumbnail";

export { VideoThumbnail } from "./video-thumbnail";
export type { VideoThumbnailProps } from "./video-thumbnail";

export { PDFThumbnail } from "./pdf-thumbnail";
export type { PDFThumbnailProps } from "./pdf-thumbnail";

export { AudioThumbnail } from "./audio-thumbnail";
export type { AudioThumbnailProps } from "./audio-thumbnail";

export { RiveThumbnail } from "./rive-thumbnail";
export type { RiveThumbnailProps } from "./rive-thumbnail";

export { TextThumbnail } from "./text-thumbnail";
export type { TextThumbnailProps } from "./text-thumbnail";


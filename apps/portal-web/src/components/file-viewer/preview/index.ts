/**
 * 文件预览组件导出
 */

// 基础组件和容器
export { BasePreviewContainer } from "./base-preview-container";

// 高级组件
export { PreviewRenderer } from "./preview-renderer";

// 具体预览组件
export { ImagePreview } from "./image-preview";
export type { ImagePreviewProps } from "./image-preview";

export { VideoPreview } from "./video-preview";
export type { VideoPreviewProps } from "./video-preview";

export { AudioPreview } from "./audio-preview";
export type { AudioPreviewProps } from "./audio-preview";

export { PDFPreview } from "./pdf-preview";
export type { PDFPreviewProps } from "./pdf-preview";

export { TextPreview } from "./text-preview";
export type { TextPreviewProps } from "./text-preview";

export { RivePreview } from "./rive-preview";
export type { RivePreviewProps } from "./rive-preview";

// 类型定义
export type {
  FilePreviewProps,
  FilePreviewModalProps,
  FilePreviewFullscreenProps,
  BasePreviewProps,
  BasePreviewContainerProps,
  PreviewState
} from "@/components/file-viewer/types/preview";

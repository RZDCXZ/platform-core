/**
 * 文件预览组件导出
 */

// 基础组件和容器
export { BasePreviewContainer } from "./base-preview-container";

// 新的纯渲染组件
export { ImagePreviewComponent } from "./image-preview-component";
export { VideoPreviewComponent } from "./video-preview-component";
export { AudioPreviewComponent } from "./audio-preview-component";
export { PDFPreviewComponent } from "./pdf-preview-component";
export { TextPreviewComponent } from "./text-preview-component";
export { RivePreviewComponent } from "./rive-preview-component";

// 类型定义
export type {
  FilePreviewProps,
  FilePreviewModalProps,
  BasePreviewComponentProps,
  BasePreviewContainerProps,
  PreviewState
} from "@/components/file-viewer/types/preview";

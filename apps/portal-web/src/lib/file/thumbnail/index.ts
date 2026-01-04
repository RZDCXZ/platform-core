// 导出类型和单独的生成器函数
export type {
  ThumbnailOptions,
  ThumbnailResult,
  ImageThumbnailOptions,
  VideoThumbnailOptions,
  PDFThumbnailOptions,
} from "./types";

export { generateImageThumbnail } from "./generators/image-generator";
export { generateVideoThumbnail } from "./generators/video-generator";
export { generatePDFThumbnail } from "./generators/pdf-generator";

export { generateThumbnail } from "./thumbnail";

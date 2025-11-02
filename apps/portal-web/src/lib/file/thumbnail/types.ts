/**
 * 文件缩略图获取功能类型定义
 */

/**
 * 缩略图生成选项
 */
export interface ThumbnailOptions {
  /** 图片质量 (0-1) */
  quality?: number;
  /** 最大宽度 */
  maxWidth?: number;
  /** 最大高度 */
  maxHeight?: number;
}

/**
 * 图片缩略图选项
 */
export interface ImageThumbnailOptions extends ThumbnailOptions {
  /** 图片格式 */
  format?: "jpeg" | "png" | "webp";
}

/**
 * 视频缩略图选项
 */
export interface VideoThumbnailOptions extends ThumbnailOptions {
  /** 视频帧提取时间点（秒） */
  seekTime?: number;
  /** 图片格式 */
  format?: "jpeg" | "png";
}

/**
 * PDF缩略图选项
 */
export interface PDFThumbnailOptions extends ThumbnailOptions {
  /** 缩略图尺寸比例 */
  scale?: number;
  /** 页面编号（默认为第一页） */
  pageNumber?: number;
  /** 图片格式 */
  format?: "jpeg" | "png";
}

/**
 * 缩略图生成结果
 */
export interface ThumbnailResult {
  /** 缩略图 data URL */
  url: string | null;
  /** 错误信息 */
  error?: string;
}

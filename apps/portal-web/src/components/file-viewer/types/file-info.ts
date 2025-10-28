/**
 * 文件查看器通用类型定义
 */

/**
 * 文件基础信息接口
 */
export interface FileInfo {
  /** 文件名称 */
  name?: string;
  /** 文件类型（MIME类型） */
  type?: string;
  /** 预览URL */
  previewUrl?: string;
  /** 文件URL或File对象 */
  fileUrl?: string | File;
}

/**
 * 扩展文件信息接口（包含标题等额外信息）
 */
export interface ExtendedFileInfo extends FileInfo {
  /** 文件标题（用于预览时显示） */
  title?: string;
}

/**
 * Uploader Utils - 统一导出模块
 *
 * 提供 uploader 组件相关的所有工具函数的统一入口。
 * 按功能分类导出，便于使用和维护。
 *
 * 文件结构：
 * - types.ts      文件类型处理（MIME类型、扩展名等）
 * - format.ts     文件格式化工具（大小、预览、URL等）
 * - validation.ts 文件校验工具（类型校验、大小校验等）
 * - config.ts     配置转换工具（props转换等）
 * - icons.tsx     UI图标工具（状态图标、文件类型图标等）
 */

// === 文件格式化工具 ===
export {
  formatFileSize,
  generateFilePreview,
  getFileNameFromUrl,
  convertToUploadFileInfo,
} from "./format";

// === 文件类型处理工具 ===
export {
  // 类型映射和常量
  EXTENSION_TO_MIME_MAP,
  FILE_TYPE_ALIAS_MAP,
  FILE_TYPE_ALIAS_TO_ACCEPT_MAP,

  // 文件类型处理函数
  getFileExtension,
  getMimeTypeFromFilename,
  checkFileTypeMatch,
  checkFileMatchesAlias,
  convertAliasToAcceptString,
  normalizeAcceptType,

  // 类型判断辅助函数
  isImageType,
  isVideoType,
  isAudioType,
  isPDFType,
  isRiveType,
  isTextType,
} from "./types";

// === 文件校验工具 ===
export {
  validateBuiltinRules,
  validateFile,
} from "./validation";

// === 配置转换工具 ===
export {
  convertToUploadyProps,
  mergeConfig,
  mergeButtonConfig,
  mergeDragDropConfig,
  mergeMediaSelectorConfig,
  mergeFileListTextConfig,
  mergeFileListMediaConfig,
  mergeFileItemMediaConfig,
  normalizeUploaderProps,
} from "./config";

// 导出配置类型
export type { NormalizedUploaderConfig } from "./config";

// === UI 图标工具 ===
export {
  getStatusIcon,
  getFileTypeIcon,
} from "./icons";

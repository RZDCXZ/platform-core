/**
 * UI 图标工具
 *
 * 提供上传状态图标和文件类型图标的获取功能，
 * 用于在 UI 组件中显示对应的可视化状态。
 */

import {
  CheckCircle,
  XCircle,
  Loader2,
  FileIcon,
  ImageIcon,
  FileText,
  FileSpreadsheet,
  FileVideo,
  Archive,
  Code,
  Presentation,
  Database,
  Clock,
  AudioLines
} from "lucide-react";
import React from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import { cn } from "@/lib/utils";

import { getMimeTypeFromFilename } from "./types";

/**
 * 获取状态图标
 */
export const getStatusIcon = (status: FileUploadStatus, className?: string) => {
  switch (status) {
    case FileUploadStatus.SUCCESS:
      return <CheckCircle className={cn("w-4 h-4 text-green-600 dark:text-green-400", className)} />;
    case FileUploadStatus.ERROR:
      return <XCircle className={cn("w-4 h-4 text-error", className)} />;
    case FileUploadStatus.UPLOADING:
      return <Loader2 className={cn("w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin", className)} />;
    case FileUploadStatus.PENDING:
      return <Clock className={cn("w-4 h-4 text-muted-foreground", className)} />;
    default:
      return null;
  }
};

/**
 * 获取文件类型图标
 * 支持多种常见文件类型，每种类型使用不同的图标和颜色
 * @param type MIME 类型或文件名（如果 MIME 类型为空，会尝试从文件名推断）
 * @param className 可选的样式类名
 */
export const getFileTypeIcon = (
  type: string,
  className?: string,
  fileName?: string,
) => {
  // 如果没有 MIME 类型但有文件名，尝试从扩展名推断
  let mimeType = type;
  if ((!type || type === "application/octet-stream") && fileName) {
    mimeType = getMimeTypeFromFilename(fileName);
  }
  // 图片类型
  if (mimeType.startsWith("image/")) {
    return <ImageIcon className={cn("w-6 h-6", className)} />;
  }

  // 视频类型
  if (mimeType.startsWith("video/")) {
    return <FileVideo className={cn("w-6 h-6", className)} />;
  }

  // 音频类型
  if (mimeType.startsWith("audio/")) {
    return <AudioLines className={cn("w-6 h-6", className)} />;
  }

  // PDF 文档
  if (mimeType === "application/pdf") {
    return <FileText className={cn("w-6 h-6", className)} />;
  }

  // Microsoft Word 文档
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mimeType === "application/msword") {
    return <FileText className={cn("w-6 h-6", className)} />;
  }

  // Microsoft Excel 表格
  if (mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      mimeType === "text/csv") {
    return <FileSpreadsheet className={cn("w-6 h-6", className)} />;
  }

  // Microsoft PowerPoint 演示文稿
  if (mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
      mimeType === "application/vnd.ms-powerpoint") {
    return <Presentation className={cn("w-6 h-6", className)} />;
  }

  // 普通文本文件
  if (mimeType === "text/plain" ||
      mimeType === "text/markdown" ||
      mimeType === "text/rtf") {
    return <FileText className={cn("w-6 h-6", className)} />;
  }

  // 代码文件
  if (mimeType === "application/javascript" ||
      mimeType === "application/typescript" ||
      mimeType === "text/javascript" ||
      mimeType === "application/json" ||
      mimeType === "text/css" ||
      mimeType === "text/html" ||
      mimeType === "application/xml" ||
      mimeType === "text/xml") {
    return <Code className={cn("w-6 h-6", className)} />;
  }

  // 压缩文件
  if (mimeType === "application/zip" ||
      mimeType === "application/x-rar-compressed" ||
      mimeType === "application/x-7z-compressed" ||
      mimeType === "application/gzip" ||
      mimeType === "application/x-tar" ||
      mimeType === "application/x-bzip2") {
    return <Archive className={cn("w-6 h-6", className)} />;
  }

  // 数据库文件
  if (mimeType === "application/x-sqlite3" ||
      mimeType === "application/vnd.sqlite3" ||
      mimeType.includes("database")) {
    return <Database className={cn("w-6 h-6", className)} />;
  }

  // Rive 动画文件
  if (mimeType === "application/rive") {
    return <FileVideo className={cn("w-6 h-6", className)} />;
  }

  // 默认文件图标
  return <FileIcon className={cn("w-6 h-6", className)} />;
};

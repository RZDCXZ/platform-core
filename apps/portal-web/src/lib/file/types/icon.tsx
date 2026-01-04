import {
  FileIcon,
  ImageIcon,
  FileText,
  FileSpreadsheet,
  FileVideo,
  Archive,
  Code,
  Presentation,
  Database,
  AudioLines,
} from "lucide-react";

import { getFileNameFromUrl } from "@/lib/file/format";
import { cn } from "@/lib/utils";

import {
  isImageType,
  isVideoType,
  isAudioType,
  isPDFType,
  isRiveType,
  isTextType,
  isWordType,
  isExcelType,
  isPowerPointType,
  isArchiveType,
  isDatabaseType,
  isCodeType,
} from "./index";

/**
 * 判断字符串是否为 URL
 * @param str 要判断的字符串
 * @returns 是否为 URL
 */
function isUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return (
      str.startsWith("http://") ||
      str.startsWith("https://") ||
      str.startsWith("//")
    );
  }
}

/**
 * 获取文件类型图标
 * 支持多种常见文件类型，每种类型使用不同的图标和颜色
 * @param input MIME 类型、文件名或文件 URL
 * @param className 可选的样式类名
 */
export const getFileTypeIcon = (input: string, className?: string) => {
  // 确定最终的文件标识符
  let fileIdentifier = input;

  // 如果输入是 URL，提取文件名
  if (isUrl(input)) {
    fileIdentifier = getFileNameFromUrl(input);
  }

  // 如果输入看起来是 MIME 类型（包含斜杠）但不是文件路径，直接使用
  if (input.includes("/") && !isUrl(input) && !input.includes(".")) {
    fileIdentifier = input;
  }

  // 使用 checker 函数判断文件类型
  if (isImageType(fileIdentifier)) {
    return <ImageIcon className={cn("h-6 w-6", className)} />;
  }

  if (isVideoType(fileIdentifier)) {
    return <FileVideo className={cn("h-6 w-6", className)} />;
  }

  if (isAudioType(fileIdentifier)) {
    return <AudioLines className={cn("h-6 w-6", className)} />;
  }

  if (isPDFType(fileIdentifier)) {
    return <FileText className={cn("h-6 w-6", className)} />;
  }

  if (isRiveType(fileIdentifier)) {
    return <FileVideo className={cn("h-6 w-6", className)} />;
  }

  // Microsoft Office 文档类型
  if (isWordType(fileIdentifier)) {
    return <FileText className={cn("h-6 w-6", className)} />;
  }

  if (isExcelType(fileIdentifier)) {
    return <FileSpreadsheet className={cn("h-6 w-6", className)} />;
  }

  if (isPowerPointType(fileIdentifier)) {
    return <Presentation className={cn("h-6 w-6", className)} />;
  }

  // 压缩文件
  if (isArchiveType(fileIdentifier)) {
    return <Archive className={cn("h-6 w-6", className)} />;
  }

  // 数据库文件
  if (isDatabaseType(fileIdentifier)) {
    return <Database className={cn("h-6 w-6", className)} />;
  }

  // 代码文件
  if (isCodeType(fileIdentifier)) {
    return <Code className={cn("h-6 w-6", className)} />;
  }

  // 文本类型
  if (isTextType(fileIdentifier)) {
    return <FileText className={cn("h-6 w-6", className)} />;
  }

  // 默认文件图标
  return <FileIcon className={cn("h-6 w-6", className)} />;
};

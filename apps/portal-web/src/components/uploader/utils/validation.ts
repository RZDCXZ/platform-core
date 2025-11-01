/**
 * 文件校验工具
 *
 * 提供文件类型校验、大小校验等上传前的文件验证功能。
 */

import type {
  FileValidationResult,
  FileValidator,
  AcceptType,
} from "@/components/uploader/types";
import { FileTypeAlias } from "@/components/uploader/types";
import { formatFileSize } from "@/lib/file";

import {
  checkFileTypeMatch,
  FILE_TYPE_ALIAS_MAP
} from "./types";

/**
 * 校验文件类型
 */
function validateFileType(
  file: File,
  accept: AcceptType
): FileValidationResult {
  const acceptTypes = Array.isArray(accept) ? accept : [accept];

  for (const acceptType of acceptTypes) {
    // 检查是否为别名
    if (Object.values(FileTypeAlias).includes(acceptType as FileTypeAlias)) {
      const aliasTypes = FILE_TYPE_ALIAS_MAP[acceptType as FileTypeAlias];
      for (const aliasType of aliasTypes) {
        if (checkFileTypeMatch(file, aliasType)) {
          return { valid: true };
        }
      }
    } else {
      // 普通类型检查
      if (checkFileTypeMatch(file, acceptType as string)) {
        return { valid: true };
      }
    }
  }

  return {
    valid: false,
    error: `不支持的文件类型：${file.type || "未知"}。仅支持：${acceptTypes.join(", ")}。`,
  };
}

/**
 * 校验文件大小
 */
function validateFileSize(
  file: File,
  maxSize?: number,
  minSize?: number
): FileValidationResult {
  if (minSize !== undefined && file.size < minSize) {
    return {
      valid: false,
      error: `文件大小不能小于 ${formatFileSize(minSize)}。当前文件大小：${formatFileSize(file.size)}`,
    };
  }

  if (maxSize !== undefined && file.size > maxSize) {
    return {
      valid: false,
      error: `文件大小不能超过 ${formatFileSize(maxSize)}。当前文件大小：${formatFileSize(file.size)}`,
    };
  }

  return { valid: true };
}

/**
 * 执行内置校验
 */
export const validateBuiltinRules = (
  file: File,
  options: {
    maxSize?: number;
    minSize?: number;
    accept?: AcceptType;
  } = {}
): FileValidationResult => {
  const { maxSize, minSize, accept } = options;

  // 校验文件大小
  if (maxSize !== undefined || minSize !== undefined) {
    const sizeResult = validateFileSize(file, maxSize, minSize);
    if (!sizeResult.valid) {
      return sizeResult;
    }
  }

  // 校验文件类型
  if (accept) {
    const typeResult = validateFileType(file, accept);
    if (!typeResult.valid) {
      return typeResult;
    }
  }

  return { valid: true };
};

/**
 * 校验单个文件
 */
export const validateFile = async (
  file: File,
  validator?: FileValidator
): Promise<FileValidationResult> => {
  if (!validator) {
    return { valid: true };
  }

  try {
    const result = await validator(file);
    return result;
  } catch (error) {
    return {
      valid: false,
      error: `校验失败: ${error instanceof Error ? error.message : "未知错误"}`,
    };
  }
};

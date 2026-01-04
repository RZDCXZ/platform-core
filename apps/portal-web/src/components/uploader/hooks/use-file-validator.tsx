/**
 * 文件校验 Hook
 * 处理文件的内置校验和自定义校验逻辑
 */

import { useCallback } from "react";

import type {
  FileValidator,
  AcceptType,
  InitialFileInfo,
} from "@/components/uploader/types";
import { FileTypeAlias } from "@/components/uploader/types";
import {
  FILE_TYPE_ALIAS_MAP,
  checkFileTypeMatch,
} from "@/components/uploader/utils/types";
import { formatFileSize } from "@/lib/file";

/**
 * 文件校验选项
 */
export interface UseFileValidatorOptions {
  /** 自定义文件校验器 */
  validator?: FileValidator;
  /** 最大文件大小（字节） */
  maxFileSize?: number;
  /** 最小文件大小（字节） */
  minFileSize?: number;
  /** 接受的文件类型 */
  accept?: AcceptType;
}

/**
 * 文件校验结果
 */
export interface FileValidationResult {
  /** 是否通过校验 */
  valid: boolean;
  /** 错误信息（如果校验失败） */
  error?: string;
}

/**
 * 文件校验 Hook
 */
export const useFileValidator = (options: UseFileValidatorOptions = {}) => {
  const { validator, maxFileSize, minFileSize, accept } = options;

  /**
   * 执行内置校验规则
   */
  const validateBuiltin = useCallback(
    (file: File | string | InitialFileInfo): FileValidationResult => {
      // 如果没有配置任何内置校验规则，直接通过
      if (maxFileSize === undefined && minFileSize === undefined && !accept) {
        return { valid: true };
      }

      // 校验文件大小
      const shouldCheckSize =
        file instanceof File || (file instanceof Object && "size" in file);
      if (
        minFileSize !== undefined &&
        shouldCheckSize &&
        file.size !== undefined &&
        file.size < minFileSize
      ) {
        return {
          valid: false,
          error: `文件大小不能小于 ${formatFileSize(minFileSize)}。当前文件大小：${formatFileSize(file.size)}`,
        };
      }

      if (
        maxFileSize !== undefined &&
        shouldCheckSize &&
        file.size !== undefined &&
        file.size > maxFileSize
      ) {
        return {
          valid: false,
          error: `文件大小不能超过 ${formatFileSize(maxFileSize)}。当前文件大小：${formatFileSize(file.size)}`,
        };
      }

      // 校验文件类型
      if (accept) {
        const acceptTypes = Array.isArray(accept) ? accept : [accept];

        for (const acceptType of acceptTypes) {
          // 检查是否为别名
          if (
            Object.values(FileTypeAlias).includes(acceptType as FileTypeAlias)
          ) {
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

        const fileType =
          file instanceof File
            ? file.type
            : typeof file === "object" && "type" in file
              ? file.type
              : "未知";
        return {
          valid: false,
          error: `不支持的文件类型：${fileType || "未知"}。仅支持：${acceptTypes.join(", ")}。`,
        };
      }

      return { valid: true };
    },
    [maxFileSize, minFileSize, accept],
  );

  /**
   * 执行自定义校验
   */
  const validateCustom = useCallback(
    async (file: File): Promise<FileValidationResult> => {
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
    },
    [validator],
  );

  /**
   * 执行完整的文件校验（内置 + 自定义）
   */
  const validateFileComplete = useCallback(
    async (file: File): Promise<FileValidationResult> => {
      // 先执行内置校验
      const builtinResult = validateBuiltin(file);
      if (!builtinResult.valid) {
        return builtinResult;
      }

      // 内置校验通过后，执行自定义校验
      return validateCustom(file);
    },
    [validateBuiltin, validateCustom],
  );

  return {
    validateFileComplete,
    validateBuiltin,
    validateCustom,
  };
};

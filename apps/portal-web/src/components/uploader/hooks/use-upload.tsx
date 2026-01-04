/**
 * 基于 @rpldy/uploady 的上传上下文 Hook
 */

import { useUploady } from "@rpldy/uploady";
import { useCallback, useState } from "react";

import type {
  ExtendedUploadContextState,
  UploadContextOptions,
  UploadFileInfo,
  InitialFileInfo,
} from "@/components/uploader/types";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { useFileManager } from "./use-file-manager";
import { useFileProcessor } from "./use-file-processor";
import { useFileValidator } from "./use-file-validator";
import { useUploadListeners } from "./use-upload-listeners";

/**
 * 扩展的上传上下文选项，包含顶层参数
 */
export interface ExtendedUploadContextOptions extends UploadContextOptions {
  /** 接受的文件类型 - 从顶层参数传入 */
  accept?: import("../types/base").AcceptType;
  /** 最大上传文件数 - 从顶层参数传入 */
  maxFiles?: number;
  /** 最大文件大小（字节） - 从顶层参数传入 */
  maxFileSize?: number;
  /** 最小文件大小（字节） - 从顶层参数传入 */
  minFileSize?: number;
}

/**
 * 基于 @rpldy/uploady 的上传上下文 Hook
 * 这个 Hook 为 @rpldy/uploady 提供额外的文件管理和状态追踪功能
 */
const useHook = (
  options: ExtendedUploadContextOptions = {},
): ExtendedUploadContextState => {
  const {
    validator,
    maxFiles,
    maxFileSize,
    minFileSize,
    accept,
    processorConfig,
  } = options;
  const uploady = useUploady();

  // 上传状态管理
  const [uploading, setUploading] = useState(false);

  // 文件管理器
  const fileManager = useFileManager({
    initialFiles: options.initialFiles,
    callbacks: options.callbacks,
    setUploading,
  });

  // 文件校验器
  const fileValidator = useFileValidator({
    validator,
    maxFileSize,
    minFileSize,
    accept,
  });

  // 文件处理器
  const fileProcessor = useFileProcessor({
    config: processorConfig,
    enabled: !!processorConfig,
    fileManager,
  });

  // 上传监听器
  useUploadListeners({
    maxFiles,
    callbacks: options.callbacks,
    fileManager,
    fileValidator,
    fileProcessor,
    setUploadingState: setUploading,
  });

  // 重试上传
  const retryUpload = useCallback(
    (id: string) => {
      const fileInfo = fileManager.getFileInfo(id);
      if (fileInfo && fileInfo.file && uploady) {
        const file = fileInfo.file;

        // 使用新的校验 Hook 执行完整校验
        fileValidator.validateFileComplete(file).then((validationResult) => {
          if (validationResult.valid) {
            // 重置文件状态
            const currentFile = fileManager.files.find(
              (f: UploadFileInfo) => f.id === id,
            );
            fileManager.updateFile(id, {
              status: currentFile?.status,
              progress: 0,
              error: undefined,
            });

            // 使用 uploady 重新上传文件
            uploady.upload([fileInfo.file!]);
          } else {
            // 校验失败，使用统一的校验失败方法
            fileManager.setValidationFailed(id, validationResult.error!);
          }
        });
      }
    },
    [fileManager, uploady, fileValidator],
  );

  // 启动文件替换选择
  const showFileUploadForReplace = useCallback(
    (targetFileId: string) => {
      if (uploady) {
        uploady.showFileUpload({ userData: { replaceTargetId: targetFileId } });
      }
    },
    [uploady],
  );

  // 包装 addFileAdvanced，添加文件格式校验
  const addFileAdvanced = useCallback(
    (fileData: string | InitialFileInfo, update = false) => {
      const validateResult = fileValidator.validateBuiltin(fileData);
      if (!validateResult.valid) {
        const error = new Error(validateResult.error || "文件格式不支持");
        error.name = "ValidationError";
        throw error;
      }
      return fileManager.addFileAdvanced(fileData, update);
    },
    [fileManager, fileValidator],
  );

  return {
    files: fileManager.files,
    uploading,
    clearFiles: fileManager.clearFiles,
    removeFile: fileManager.removeFile,
    retryUpload,
    getFileInfo: fileManager.getFileInfo,
    addFileAdvanced: addFileAdvanced,
    showFileUploadForReplace,
  };
};

const [useUpload, UploadProvider] = createHookedContext(useHook);
export { UploadProvider, useUpload };

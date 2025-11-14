/**
 * 基于 @rpldy/uploady 的上传上下文 Hook
 */

import { useUploady } from "@rpldy/uploady";
import { useCallback, useState } from "react";

import type {
  ExtendedUploadContextState,
  UploadContextOptions,
  UploadFileInfo,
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
  options: ExtendedUploadContextOptions = {}
): ExtendedUploadContextState => {
  const { validator, maxFiles, maxFileSize, minFileSize, accept, processorConfig } = options;
  const uploady = useUploady();

  // 上传状态管理
  const [uploading, setUploading] = useState(false);

  // 使用文件管理 Hook（合并了列表管理和状态管理）
  const fileManager = useFileManager({
    initialFiles: options.initialFiles,
    callbacks: options.callbacks,
    setUploading,
  });

  // 使用文件校验 Hook
  const fileValidator = useFileValidator({
    validator,
    maxFileSize,
    minFileSize,
    accept,
  });

  // 直接使用文件处理器 Hook
  const fileProcessor = useFileProcessor({
    config: processorConfig,
    enabled: !!processorConfig,
    setProcessing: fileManager.setProcessing,
    setSuccess: fileManager.setSuccess,
    setError: fileManager.setError,
    updateFile: fileManager.updateFile,
  });

    // 使用上传监听器 Hook
  useUploadListeners({
    maxFiles,
    // 文件管理方法
    files: fileManager.files,
    getFileInfo: fileManager.getFileInfo,
    createFileInfoFromItem: fileManager.createFileInfoFromItem,
    addFileToList: fileManager.addFile,
    // 文件状态管理方法
    setSuccess: fileManager.setSuccess,
    setError: fileManager.setError,
    setFileUploading: fileManager.setFileUploading,
    updateProgress: fileManager.updateProgress,
    setCancelled: fileManager.setCancelled,
    // 文件处理器方法
    executeFileProcessors: fileProcessor.executeFileProcessors,
    hasProcessors: fileProcessor.hasProcessors,
    // 上传状态管理
    setUploadingState: setUploading,
    // 文件校验方法
    validateFileComplete: fileValidator.validateFileComplete,
    onValidationFailed: options.callbacks?.onValidationFailed,
    onBatchAdd: options.callbacks?.onBatchAdd,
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
            const currentFile = fileManager.files.find((f: UploadFileInfo) => f.id === id);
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
    [
      fileManager,
      uploady,
      fileValidator,
    ]
  );

  // 启动文件替换选择
  const showFileUploadForReplace = useCallback(
    (targetFileId: string) => {
      if (uploady) {
        uploady.showFileUpload({ userData: { replaceTargetId: targetFileId },  });
      }
    },
    [uploady]
  );

  return {
    files: fileManager.files,
    uploading,
    clearFiles: fileManager.clearFiles,
    removeFile: fileManager.removeFile,
    retryUpload,
    getFileInfo: fileManager.getFileInfo,
    addFileAdvanced: fileManager.addFileAdvanced,
    showFileUploadForReplace,
  };
};

const [useUpload, UploadProvider] = createHookedContext(useHook);
export { UploadProvider, useUpload };

/**
 * 基于 @rpldy/uploady 的上传上下文 Hook
 */

import { useUploady } from "@rpldy/uploady";
import { useCallback, useState } from "react";

import type {
  ExtendedUploadContextState,
  UploadContextOptions,
  InitialFileInfo,
  UploadFileInfo,
} from "@/components/uploader/types";
import { convertToUploadFileInfo } from "@/components/uploader/utils";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { getFileExtension } from "@/lib/file/types";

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
  const { validator, maxFiles, maxFileSize, minFileSize, accept, callbacks, processorConfig } = options;
  const uploady = useUploady();

  // 上传状态管理
  const [uploading, setUploading] = useState(false);

  // 使用文件管理 Hook（合并了列表管理和状态管理）
  const fileManager = useFileManager({
    initialFiles: options.initialFiles?.filter(
      (item): item is InitialFileInfo => typeof item === "object"
    ),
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
    findFileInfoByItem: fileManager.findFileInfoByItem,
    createFileInfoFromItem: fileManager.createFileInfoFromItem,
    addFileToList: fileManager.addFile,
    // 文件状态管理方法
    setSuccess: fileManager.setSuccess,
    setError: fileManager.setError,
    setFileUploading: fileManager.setFileUploading,
    updateProgress: fileManager.updateProgress,
    setValidationFailed: fileManager.setValidationFailed,
    setCancelled: fileManager.setCancelled,
    // 文件处理器方法
    executeFileProcessors: fileProcessor.executeFileProcessors,
    hasProcessors: fileProcessor.hasProcessors,
    // 上传状态管理
    setUploadingState: setUploading,
    // 文件校验方法
    validateFileComplete: fileValidator.validateFileComplete,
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

  // 清空文件列表（同时清除上传状态）
  const clearFiles = useCallback(() => {
    fileManager.clearFiles();
    setUploading(false);
  }, [fileManager, setUploading]);

  // 删除文件（回调已集成到 fileManager.removeFile 中）
  const removeFileWithCallback = useCallback(
    (id: string) => {
      // fileManager.removeFile 已经包含了回调触发逻辑
      fileManager.removeFile(id);
    },
    [fileManager]
  );

  // 添加文件的方法，支持字符串URL和文件信息对象
  const addFile = useCallback(
    (fileData: string | InitialFileInfo, update = false) => {
      let uploadFileInfo: UploadFileInfo;

      if (update) {
        // 更新模式：需要获取现有文件信息并合并
        const fileInfo = typeof fileData === "string" ? { url: fileData } : fileData;
        const existingFile = fileInfo.id ? fileManager.getFileInfo(fileInfo.id) : undefined;

        if (existingFile) {
          // 合并现有文件信息和新提供的信息，只更新用户提供的字段
          uploadFileInfo = {
            ...existingFile,
            // 只更新用户明确提供的字段
            ...(fileInfo.url !== undefined && { url: fileInfo.url }),
            ...(fileInfo.name !== undefined && {
              name: fileInfo.name,
              nameWithoutExtension: fileInfo.nameWithoutExtension || fileInfo.name.replace(/\.[^/.]+$/, ""),
              extension: fileInfo.extension || getFileExtension(fileInfo.name),
            }),
            ...(fileInfo.nameWithoutExtension !== undefined && { nameWithoutExtension: fileInfo.nameWithoutExtension }),
            ...(fileInfo.extension !== undefined && { extension: fileInfo.extension }),
            ...(fileInfo.size !== undefined && { size: fileInfo.size }),
            ...(fileInfo.type !== undefined && { type: fileInfo.type }),
            ...(fileInfo.error !== undefined && { error: fileInfo.error }),
            ...(fileInfo.processing !== undefined && { processing: fileInfo.processing }),
            ...(fileInfo.metadata !== undefined && {
              metadata: { ...existingFile.metadata, ...fileInfo.metadata }
            }),
          };
        } else {
          // 如果现有文件不存在，回退到创建新文件
          uploadFileInfo = convertToUploadFileInfo(fileData, "added");
        }
      } else {
        // 添加模式：直接转换
        uploadFileInfo = convertToUploadFileInfo(fileData, "added");
      }

      fileManager.addFile(uploadFileInfo, update);

      // 触发成功回调（URL 添加也视为成功）
      callbacks?.onSuccess?.(uploadFileInfo);
    },
    [fileManager, callbacks]
  );

  // 启动文件替换选择
  const showFileUploadForReplace = useCallback(
    (targetFileId: string) => {
      if (uploady) {
        uploady.showFileUpload({ userData: { replaceTargetId: targetFileId } });
      }
    },
    [uploady]
  );

  return {
    files: fileManager.files,
    uploading,
    clearFiles,
    removeFile: removeFileWithCallback,
    retryUpload,
    getFileInfo: fileManager.getFileInfo,
    addFile,
    showFileUploadForReplace,
  };
};

const [useUpload, UploadProvider] = createHookedContext(useHook);
export { UploadProvider, useUpload };

/**
 * 基于 @rpldy/uploady 的上传上下文 Hook
 */

import { useUploady } from "@rpldy/uploady";
import { useCallback, useState, useRef } from "react";

import type {
  ExtendedUploadContextState,
  UploadContextOptions,
  InitialFileInfo,
  UploadFileInfo,
} from "@/components/uploader/types";
import {
  validateFile,
  validateBuiltinRules,
  convertToUploadFileInfo,
} from "@/components/uploader/utils";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { getFileExtension } from "@/lib/file/types";

import { useFileManagement } from "./use-file-management";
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
  const { validator, maxFileSize, minFileSize, accept, callbacks } = options;
  const uploady = useUploady();

  // 替换目标文件ID状态 - 用于标记当前操作是替换哪个文件
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  // 上传状态管理
  const [uploading, setUploading] = useState(false);

  // 用于映射 BatchItem.id 到替换目标ID的映射表
  const itemIdToReplaceIdRef = useRef<Map<string, string>>(new Map());

  // 使用文件管理 Hook
  const fileManagement = useFileManagement(options, itemIdToReplaceIdRef, setUploading);

  // 使用上传监听器 Hook
  useUploadListeners(
    options,
    fileManagement,
    replaceTargetId,
    setReplaceTargetId,
    itemIdToReplaceIdRef,
    setUploading
  );

  // 重试上传
  const retryUpload = useCallback(
    (id: string) => {
      const fileInfo = fileManagement.getFileInfo(id);
      if (fileInfo && fileInfo.file && uploady) {
        const file = fileInfo.file;

        // 首先执行内置校验（如果有相关配置）
        if (
          maxFileSize !== undefined ||
          minFileSize !== undefined ||
          accept
        ) {
          const builtinResult = validateBuiltinRules(file, {
            maxSize: maxFileSize,
            minSize: minFileSize,
            accept,
          });
          if (!builtinResult.valid) {
            // 内置校验失败，更新错误信息
            fileManagement.updateFileStatus(id, {
              error: builtinResult.error,
            });
            callbacks?.onValidationFailed?.(fileInfo, builtinResult.error!);
            return;
          }
        }

        // 然后执行自定义校验
        validateFile(file, validator).then((validationResult) => {
          if (validationResult.valid) {
            // 重置文件状态
            fileManagement.updateFileStatus(id, {
              status: fileManagement.files.find((f) => f.id === id)?.status,
              progress: 0,
              error: undefined,
            });

            // 使用 uploady 重新上传文件
            uploady.upload([fileInfo.file!]);
          } else {
            // 自定义校验仍然失败，更新错误信息
            fileManagement.updateFileStatus(id, {
              error: validationResult.error,
            });
            callbacks?.onValidationFailed?.(
              fileInfo,
              validationResult.error!
            );
          }
        });
      }
    },
    [
      fileManagement,
      uploady,
      validator,
      maxFileSize,
      minFileSize,
      accept,
      callbacks,
    ]
  );

  // 清空文件列表（同时清除上传状态）
  const clearFiles = useCallback(() => {
    fileManagement.clearFiles();
    setUploading(false);
  }, [fileManagement, setUploading]);

  // 带回调的删除文件
  const removeFileWithCallback = useCallback(
    (id: string) => {
      const fileInfo = fileManagement.getFileInfo(id);
      if (fileInfo) {
        // 调用删除回调
        callbacks?.onRemove?.(fileInfo);
      }
      // 执行实际删除
      fileManagement.removeFile(id);
    },
    [fileManagement, callbacks]
  );

  // 添加文件的方法，支持字符串URL和文件信息对象
  const addFile = useCallback(
    (fileData: string | InitialFileInfo, update = false) => {
      let uploadFileInfo: UploadFileInfo;

      if (update) {
        // 更新模式：需要获取现有文件信息并合并
        const fileInfo = typeof fileData === "string" ? { url: fileData } : fileData;
        const existingFile = fileInfo.id ? fileManagement.getFileInfo(fileInfo.id) : undefined;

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

      fileManagement.addFileToList(uploadFileInfo, update);

      // 触发成功回调（URL 添加也视为成功）
      callbacks?.onSuccess?.(uploadFileInfo);
    },
    [fileManagement, callbacks]
  );

  // 启动文件替换选择
  const showFileUploadForReplace = useCallback(
    (targetFileId: string) => {
      setReplaceTargetId(targetFileId);
      if (uploady) {
        uploady.showFileUpload();
      }
    },
    [uploady, setReplaceTargetId]
  );

  return {
    files: fileManagement.files,
    uploading,
    clearFiles,
    removeFile: removeFileWithCallback,
    retryUpload,
    getFileInfo: fileManagement.getFileInfo,
    addFile,
    showFileUploadForReplace,
  };
};

const [useUpload, UploadProvider] = createHookedContext(useHook);
export { UploadProvider, useUpload };

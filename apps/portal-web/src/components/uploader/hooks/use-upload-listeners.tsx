import {
  useItemFinishListener,
  useItemProgressListener,
  useItemStartListener,
  useItemErrorListener,
  useItemCancelListener,
  useItemAbortListener,
  useBatchStartListener,
  useBatchFinishListener,
  useRequestPreSend,
  useBatchAddListener,
  FILE_STATES,
  useUploady,
} from "@rpldy/uploady";
import { useRef } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type {
  UploadFileInfo,
  FileValidator,
  UploadCallbacks,
} from "@/components/uploader/types";
import { validateFile, validateBuiltinRules } from "@/components/uploader/utils";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 上传监听器参数类型
 */
export interface UseUploadListenersOptions {
  /** 文件上传相关回调 */
  callbacks?: UploadCallbacks;
  /** 自定义文件校验器 */
  validator?: FileValidator;
  /** 最大文件数量 */
  maxFiles?: number;
  /** 最大文件大小（字节） */
  maxFileSize?: number;
  /** 最小文件大小（字节） */
  minFileSize?: number;
  /** 接受的文件类型 */
  accept?: import("../types/base").AcceptType;

  // 文件管理相关方法
  /** 当前文件列表 */
  files: UploadFileInfo[];
  /** 根据批次项查找文件信息 */
  findFileInfoByItem: (item: BatchItem) => UploadFileInfo | undefined;
  /** 从批次项创建文件信息 */
  createFileInfoFromItem: (item: BatchItem) => UploadFileInfo;
  /** 更新文件状态 */
  updateFileStatus: (fileId: string, updates: Partial<UploadFileInfo>) => void;
  /** 添加文件到列表 */
  addFileToList: (fileInfo: UploadFileInfo, update?: boolean) => void;
  /** 触发完成回调 */
  triggerCompletionCallbacks: (fileInfo: UploadFileInfo) => void;

  // 文件处理器相关方法
  /** 执行文件处理器 */
  executeFileProcessors: (fileInfo: UploadFileInfo) => Promise<void>;
  /** 是否有处理器 */
  hasProcessors: boolean;

  // 上传状态管理
  /** 设置上传状态 */
  setUploadingState: (uploading: boolean) => void;
}

/**
 * 上传监听器相关的 Hook
 * 处理所有 @rpldy/uploady 的监听器逻辑
 */
export const useUploadListeners = (options: UseUploadListenersOptions) => {
  const {
    callbacks,
    validator,
    maxFiles = Infinity,
    maxFileSize,
    minFileSize,
    accept,
    files,
    findFileInfoByItem,
    createFileInfoFromItem,
    updateFileStatus,
    addFileToList,
    executeFileProcessors,
    triggerCompletionCallbacks,
    hasProcessors,
    setUploadingState,
  } = options;

  const uploady = useUploady();

  // 用于跟踪校验失败的文件ID，使用 ref 来避免异步状态更新的时序问题
  const validationFailedFilesRef = useRef<Set<string>>(new Set());

  // 处理批量文件添加
  useBatchAddListener(async (batch, options) => {
    // 从 options.userData 获取替换目标信息
    const replaceTargetId = options.userData?.replaceTargetId as string;

    // 为批次中的每个文件创建 UploadFileInfo
    const newFileInfos: UploadFileInfo[] = [];
    const validItems: BatchItem[] = [];

    // 首先检查每个文件是否超过数量限制
    for (let i = 0; i < batch.items.length; i++) {
      const item = batch.items[i];
      const fileInfo = findFileInfoByItem(item);

      if (!fileInfo) {
        // 如果是替换模式，不需要检查文件数量限制，因为是替换现有文件
        if (!replaceTargetId) {
          // 只有在非替换模式下才检查是否超过最大文件数量限制（包括现有文件和已验证的新文件）
          const currentFileCount = files.length + validItems.length;
          if (currentFileCount >= maxFiles) {
            // 超过限制，创建错误文件信息并触发回调，但不添加到文件列表
            const errorFileInfo = createFileInfoFromItem(item);
            errorFileInfo.status = FileUploadStatus.ERROR;
            errorFileInfo.error = `文件数量超过限制，最多只能上传 ${maxFiles} 个文件`;
            // 触发校验失败回调
            callbacks?.onValidationFailed?.(errorFileInfo, errorFileInfo.error);

            // 阻止该文件上传
            uploady.abort(item.id);
            continue;
          }
        }

        // 文件通过数量限制检查（或者是替换模式），加入有效列表
        validItems.push(item);
      }
    }

    // 处理通过数量限制检查的文件，并执行其他校验
    for (const item of validItems) {
      const existingFileInfo = findFileInfoByItem(item);

      if (!existingFileInfo) {
        // 创建新的文件信息
        const fileInfo = createFileInfoFromItem(item);
        const file = item.file as File;
        let validationPassed = true;
        let validationError: string | undefined;

        // 执行内置校验（如果有相关配置）
        if (maxFileSize !== undefined || minFileSize !== undefined || accept) {
          const builtinResult = validateBuiltinRules(file, {
            maxSize: maxFileSize,
            minSize: minFileSize,
            accept,
          });

          if (!builtinResult.valid) {
            validationPassed = false;
            validationError = builtinResult.error;
          }
        }

        // 执行自定义校验（只有内置校验通过时才执行）
        if (validationPassed && validator) {
          const validationResult = await validateFile(file, validator);
          if (!validationResult.valid) {
            validationPassed = false;
            validationError = validationResult.error;
          }
        }

        // 如果校验失败，标记文件状态为错误并阻止上传
        if (!validationPassed) {
          fileInfo.status = FileUploadStatus.ERROR;
          fileInfo.error = validationError;

          // 标记为校验失败的文件
          validationFailedFilesRef.current.add(fileInfo.id);

          // 阻止该文件上传
          uploady.abort(item.id);

          // 触发校验失败回调
          callbacks?.onValidationFailed?.(fileInfo, validationError!);
        }

        if (replaceTargetId) {
          // 设置 fileInfo 的 ID 为替换目标ID，并使用替换模式添加
          fileInfo.id = replaceTargetId;
          addFileToList(fileInfo, true); // 使用更新模式，覆盖现有文件
        } else {
          addFileToList(fileInfo); // 正常添加模式
        }

        newFileInfos.push(fileInfo);
        // 触发文件添加回调
        callbacks?.onAdd?.(fileInfo);
      } else {
        newFileInfos.push(existingFileInfo);
        callbacks?.onAdd?.(existingFileInfo);
      }
    }

    // 触发批量添加回调
    if (newFileInfos.length > 0) {
      callbacks?.onBatchAdd?.(newFileInfos);
    }
  });

  // 监听批次开始
  useBatchStartListener(() => {
    setUploadingState(true);
  });

  // 监听批次完成
  useBatchFinishListener((_batch) => {
    // 检查所有文件的状态，判断批次是否真正完成
    const hasUploadingFiles = files.some(
      (f: UploadFileInfo) => f.status === FileUploadStatus.UPLOADING
    );

    // 检查是否有文件还在处理中（上传中、待处理、处理中）
    const hasProcessingFiles = files.some(
      (f: UploadFileInfo) => f.status === FileUploadStatus.PENDING ||
             f.status === FileUploadStatus.UPLOADED_PENDING_PROCESS ||
             f.status === FileUploadStatus.PROCESSING
    );

    // 只有当没有文件在上传且没有文件在处理时，才认为批次真正完成
    if (!hasUploadingFiles && !hasProcessingFiles) {
      setUploadingState(false);

      const successResults = files.filter((f: UploadFileInfo) => f.status === FileUploadStatus.SUCCESS);
      if (successResults.length > 0) {
        callbacks?.onBatchSuccess?.(successResults);
      }
    }
  });

  // 监听单个文件开始上传
  useItemStartListener(async (item) => {
    let fileInfo = findFileInfoByItem(item);
    if (!fileInfo) {
      // 创建新的文件信息
      fileInfo = createFileInfoFromItem(item);
    }

    // 检查是否是校验失败的文件，如果是则阻止上传
    if (validationFailedFilesRef.current.has(fileInfo.id)) {
      return false;
    }

    // 更新文件状态为上传中
    updateFileStatus(fileInfo.id, { status: FileUploadStatus.UPLOADING });

    return true; // 继续上传
  });

  // 监听上传进度
  useItemProgressListener((item) => {
    const fileInfo = findFileInfoByItem(item);
    if (fileInfo) {
      updateFileStatus(fileInfo.id, { progress: item.completed || 0 });
    }
  });

  // 在上传之前添加 filename 参数
  useRequestPreSend(({ items, options: requestOptions }) => {
    if (items && items.length > 0) {
      // 获取第一个文件项，参考 https://react-uploady.org/docs/api/hooks/useRequestPreSend/
      const item = items[0];
      const file = item.file;

      if (file && file.name && requestOptions?.destination) {
        // 为 destination 的 params 添加 filename
        if (!requestOptions.destination.params) {
          requestOptions.destination.params = {};
        }
        // 对包含非 Latin1 字符的文件名进行 URL 编码，避免 btoa 错误
        try {
          // 尝试直接使用文件名，如果包含非 Latin1 字符则进行编码
          requestOptions.destination.params.filename = encodeURIComponent(
            file.name
          );
        } catch (error) {
          // 如果编码失败，使用时间戳生成备用文件名
          const timestamp = Date.now();
          const extension = file.name.split(".").pop() || "";
          requestOptions.destination.params.filename = `file_${timestamp}${
            extension ? "." + extension : ""
          }`;
        }
      }
    }
    return { items, options: requestOptions };
  });

  // 监听上传完成
  useItemFinishListener(async (item) => {
    const fileInfo = findFileInfoByItem(item);
    if (fileInfo) {
      // 清除校验失败标记（如果有的话）
      validationFailedFilesRef.current.delete(fileInfo.id);

      const success = item.state === FILE_STATES.FINISHED;

      // TUS 上传如果触发分片，uploadResponse.results 只有最后一个元素的 data 才有数据
      let url: string | undefined;
      if (success && item.uploadResponse?.results) {
        const lastResult = item.uploadResponse.results[
          item.uploadResponse.results.length - 1
        ];
        url = lastResult.data?.url;
        // 如果没找到，尝试从 uploadResponse 直接获取
        url = url || item.uploadResponse?.url;
      }

      if (success) {
        // 上传成功
        updateFileStatus(fileInfo.id, {
          status: FileUploadStatus.SUCCESS,
          url,
        });

        // 判断是否有处理器需要执行
        if (hasProcessors) {
          // 有处理器，执行文件处理
          await executeFileProcessors({
            ...fileInfo,
            url,
            status: FileUploadStatus.SUCCESS,
          });
        } else {
          // 没有处理器，直接触发完成回调
          const completedFileInfo = {
            ...fileInfo,
            status: FileUploadStatus.SUCCESS,
            url,
          };

          callbacks?.onSuccess?.(completedFileInfo);

          // 触发完成回调
          triggerCompletionCallbacks(completedFileInfo);
        }
      } else {
        // 上传失败
        updateFileStatus(fileInfo.id, {
          status: FileUploadStatus.ERROR,
          progress: fileInfo.progress,
          url,
          error: "上传失败",
        });
      }
    }
  });

  // 监听上传错误
  useItemErrorListener((item) => {
    const fileInfo = findFileInfoByItem(item);
    if (fileInfo) {
      // 清除校验失败标记（如果有的话）
      validationFailedFilesRef.current.delete(fileInfo.id);

      const errorMessage = fileInfo.error?.toString() || "上传错误";

      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.ERROR,
        error: errorMessage,
      });
    }
  });

  // 监听上传取消
  useItemCancelListener((item) => {
    const fileInfo = findFileInfoByItem(item);
    if (fileInfo) {
      // 如果是校验失败的文件，不要覆盖错误状态
      if (validationFailedFilesRef.current.has(fileInfo.id)) {
        return;
      }

      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.CANCELLED,
        error: "上传取消",
      });
    }
  });

  // 监听上传中止
  useItemAbortListener((item) => {
    const fileInfo = findFileInfoByItem(item);
    if (fileInfo) {
      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.CANCELLED,
        error: "上传终止",
      });
    }
  });

  // 这个 Hook 现在主要负责监听上传事件，不再管理 uploading 状态
};

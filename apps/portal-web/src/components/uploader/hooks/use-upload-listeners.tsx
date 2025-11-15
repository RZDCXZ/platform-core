import {
  useItemFinishListener,
  useItemProgressListener,
  useItemStartListener,
  useItemErrorListener,
  useItemCancelListener,
  useItemAbortListener,
  useBatchStartListener,
  useRequestPreSend,
  useBatchAddListener,
  FILE_STATES,
  useUploady,
} from "@rpldy/uploady";
import { useRef } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type { UploadFileInfo } from "@/components/uploader/types";

import type { FileValidationResult } from "./use-file-validator";
import type { BatchItem } from "@rpldy/uploady";

/**
 * 上传监听器参数类型
 */
export interface UseUploadListenersOptions {
  /** 最大文件数量 */
  maxFiles?: number;

  // 文件管理相关方法
  /** 当前文件列表 */
  files: UploadFileInfo[];
  /** 根据批次项查找文件信息 */
  getFileInfo: (id: string) => UploadFileInfo | undefined;
  /** 从批次项创建文件信息 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
  createFileInfoFromItem: (item: BatchItem, userData?: any) => UploadFileInfo;
  /** 添加文件到列表 */
  addFileToList: (
    fileInfo: UploadFileInfo,
    update?: boolean,
    onAdd?: (addedFileInfo: UploadFileInfo, updatedFiles: UploadFileInfo[]) => void,
  ) => void;

  // 文件处理器相关方法
  /** 执行文件处理器 */
  executeFileProcessors: (fileInfo: UploadFileInfo) => Promise<void>;
  /** 是否有处理器 */
  hasProcessors: boolean;

  // 上传状态管理
  /** 设置上传状态 */
  setUploadingState: (uploading: boolean) => void;

  // 文件状态管理方法 - 来自 useFileStatus
  /** 设置文件为上传中状态 */
  setFileUploading: (fileId: string) => void;
  /** 更新上传进度 */
  updateProgress: (fileId: string, progress: number) => void;
  /** 设置文件为成功状态 */
  setSuccess: (
    fileId: string,
    url?: string,
    additionalData?: Record<string, unknown>,
    shouldCallback?: boolean,
  ) => void;
  /** 设置文件为错误状态 */
  setError: (fileId: string, error: string) => void;
  /** 设置文件为取消状态 */
  setCancelled: (fileId: string, reason?: string) => void;

  // 文件校验相关方法
  /** 执行完整文件校验 */
  validateFileComplete: (file: File) => Promise<FileValidationResult>;

  // 回调函数
  /** 校验失败回调 */
  onValidationFailed?: (fileInfo: UploadFileInfo, error: string) => void;
  /** 批量添加完成回调 */
  onBatchAdd?: (addedFiles: UploadFileInfo[]) => void;
} /**
 * 上传监听器相关的 Hook
 * 处理所有 @rpldy/uploady 的监听器逻辑
 */
export const useUploadListeners = (options: UseUploadListenersOptions) => {
  const {
    maxFiles = Infinity,
    files,
    getFileInfo,
    createFileInfoFromItem,
    addFileToList,
    executeFileProcessors,
    hasProcessors,
    setUploadingState,
    setFileUploading,
    updateProgress,
    setSuccess,
    setError,
    setCancelled,
    validateFileComplete,
    onValidationFailed,
    onBatchAdd,
  } = options;

  const uploady = useUploady();

  // 用于跟踪校验失败的文件ID，使用 ref 来避免异步状态更新的时序问题
  const validationFailedFilesRef = useRef<Set<string>>(new Set());
  // 用于映射原始 item ID 到替换目标 ID 的关系
  const itemIdMappingRef = useRef<Map<string, string>>(new Map());

  // 处理批量文件添加
  useBatchAddListener(async (batch, options) => {
    const replaceTargetId = options.userData?.replaceTargetId as string;
    const isReplaceMode = Boolean(replaceTargetId);
    const maxAllowedFiles = maxFiles + (isReplaceMode ? 1 : 0);

    // 用于收集成功添加的文件信息
    const addedFiles: UploadFileInfo[] = [];

    // 辅助函数：检查文件数量限制
    const isWithinFileLimit = (currentValidCount: number): boolean => {
      return (files.length + currentValidCount) < maxAllowedFiles;
    };

    // 辅助函数：处理单个文件项
    const processFileItem = async (item: BatchItem): Promise<void> => {
      const fileInfo = createFileInfoFromItem(item, options.userData);

      // 处理替换模式下的ID映射
      if (isReplaceMode) {
        fileInfo.id = replaceTargetId;
        itemIdMappingRef.current.set(item.id, replaceTargetId);
      }

      // 执行文件校验
      const validationResult = await validateFileComplete(item.file as File);

      if (!validationResult.valid) {
        // 校验失败：标记状态并阻止上传
        validationFailedFilesRef.current.add(fileInfo.id);
        uploady.abort(item.id);

        // 使用 addFileToList 的回调直接触发校验失败回调
        addFileToList({
          ...fileInfo,
          status: FileUploadStatus.ERROR,
          error: validationResult.error,
        }, isReplaceMode, (addedFileInfo) => {
          onValidationFailed?.(addedFileInfo, validationResult.error!);
        });
      } else {
        // 校验通过，正常添加文件
        addFileToList(fileInfo, isReplaceMode);
        // 添加到成功添加的文件列表
        addedFiles.push(fileInfo);
      }
    };

    // 主处理逻辑：过滤超出限制的文件并处理有效文件
    let validItemCount = 0;
    const processingPromises: Promise<void>[] = [];

    for (const item of batch.items) {
      // 检查文件数量限制
      if (!isWithinFileLimit(validItemCount)) {
        console.warn("已达最大文件数量限制，跳过文件：", item.file.name);
        uploady.abort(item.id);
        continue;
      }

      validItemCount++;
      // 并行处理文件校验（但要注意不要过多的并发）
      processingPromises.push(processFileItem(item));
    }

    // 等待所有文件处理完成
    await Promise.allSettled(processingPromises);

    // 如果有成功添加的文件，触发批量添加回调
    if (addedFiles.length > 0 && onBatchAdd) {
      onBatchAdd(addedFiles);
    }
  });

  // 监听批次开始
  useBatchStartListener(() => {
    setUploadingState(true);
  });

  // 监听单个文件开始上传
  useItemStartListener(async (item, options) => {
    // 从 options.userData 获取替换目标信息
    const replaceTargetId = options.userData?.replaceTargetId as string;
    let fileInfo = getFileInfo(replaceTargetId || item.id);
    if (!fileInfo) {
      // 创建新的文件信息
      fileInfo = createFileInfoFromItem(item, options.userData);
    }

    // 检查是否是校验失败的文件，如果是则阻止上传
    if (validationFailedFilesRef.current.has(fileInfo.id)) {
      return false;
    }

    // 更新文件状态为上传中
    setFileUploading(fileInfo.id);

    return true; // 继续上传
  });

  // 监听上传进度
  useItemProgressListener((item) => {
    // 首先尝试从映射中获取替换目标 ID，如果没有则使用原始 ID
    const targetId = itemIdMappingRef.current.get(item.id) || item.id;
    const fileInfo = getFileInfo(targetId);
    if (fileInfo) {
      updateProgress(fileInfo.id, item.completed || 0);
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
            file.name,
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
  useItemFinishListener(async (item, options) => {
    const replaceTargetId = options.userData?.replaceTargetId as string;
    const targetId =
      replaceTargetId || itemIdMappingRef.current.get(item.id) || item.id;
    const fileInfo = getFileInfo(targetId);
    if (fileInfo) {
      // 清除校验失败标记（如果有的话）
      validationFailedFilesRef.current.delete(fileInfo.id);
      // 清除 ID 映射
      itemIdMappingRef.current.delete(item.id);

      const success = item.state === FILE_STATES.FINISHED;

      // TUS 上传如果触发分片，uploadResponse.results 只有最后一个元素的 data 才有数据
      let url: string | undefined;
      if (success && item.uploadResponse?.results) {
        const lastResult =
          item.uploadResponse.results[item.uploadResponse.results.length - 1];
        url = lastResult.data?.url;
        // 如果没找到，尝试从 uploadResponse 直接获取
        url = url || item.uploadResponse?.url;
      }

      if (success) {
        // 判断是否有处理器需要执行
        if (hasProcessors) {
          // 有处理器，先设置成功状态（不会触发回调，因为还有处理中的文件）
          setSuccess(fileInfo.id, url, {}, false);

          // 执行文件处理
          await executeFileProcessors({
            ...fileInfo,
            url,
            status: FileUploadStatus.SUCCESS,
          });
        } else {
          // 没有处理器，使用 setSuccess 自动触发批次完成检查和回调
          setSuccess(fileInfo.id, url);
        }
      } else {
        // 上传失败，使用 setError 统一处理
        setError(fileInfo.id, "上传失败");
      }
    }
  });

  // 监听上传错误
  useItemErrorListener((item, options) => {
    const replaceTargetId = options.userData?.replaceTargetId as string;
    const targetId =
      replaceTargetId || itemIdMappingRef.current.get(item.id) || item.id;
    const fileInfo = getFileInfo(targetId);
    if (fileInfo) {
      // 清除校验失败标记（如果有的话）
      validationFailedFilesRef.current.delete(fileInfo.id);
      // 清除 ID 映射
      itemIdMappingRef.current.delete(item.id);

      const errorMessage = fileInfo.error?.toString() || "上传错误";

      setError(fileInfo.id, errorMessage);
    }
  });

  // 监听上传取消
  useItemCancelListener((item, options) => {
    const replaceTargetId = options.userData?.replaceTargetId as string;
    const targetId =
      replaceTargetId || itemIdMappingRef.current.get(item.id) || item.id;
    const fileInfo = getFileInfo(targetId);
    if (fileInfo) {
      // 如果是校验失败的文件，不要覆盖错误状态
      if (validationFailedFilesRef.current.has(fileInfo.id)) {
        return;
      }

      // 清除 ID 映射
      itemIdMappingRef.current.delete(item.id);

      setCancelled(fileInfo.id, "上传取消");
    }
  });

  // 监听上传中止
  useItemAbortListener((item, options) => {
    const replaceTargetId = options.userData?.replaceTargetId as string;
    const targetId =
      replaceTargetId || itemIdMappingRef.current.get(item.id) || item.id;
    const fileInfo = getFileInfo(targetId);
    if (fileInfo) {
      if (validationFailedFilesRef.current.has(fileInfo.id)) {
        return;
      }
      // 清除 ID 映射
      itemIdMappingRef.current.delete(item.id);

      setCancelled(fileInfo.id, "上传终止");
    }
  });
};

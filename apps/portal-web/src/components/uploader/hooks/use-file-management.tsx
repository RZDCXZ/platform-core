import { useCallback, useState, useEffect, useMemo } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type {
  UploadFileInfo,
  UploadContextOptions,
  UploadResult,
} from "@/components/uploader/types";
import { convertToUploadFileInfo } from "@/components/uploader/utils";
import { getMimeTypeFromFilename } from "@/lib/file";
import { getFileNameWithoutExtension } from "@/lib/file/format/filename";

import { useFileProcessor } from "./use-file-processor";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 文件管理相关的 Hook
 * 处理文件列表的增删改查、状态更新等操作
 * 新版本：集成可插拔处理器系统
 */
export const useFileManagement = (
  options: UploadContextOptions = {},
  itemIdToReplaceIdRef?: React.RefObject<Map<string, string>>,
  setUploading?: (uploading: boolean) => void
) => {
  const { initialFiles, processorConfig } = options;
  const [files, setFiles] = useState<UploadFileInfo[]>([]);

  // 文件处理器
  const fileProcessor = useFileProcessor({
    config: processorConfig,
    enabled: !!processorConfig,
    onProcessed: (fileInfo, data) => {
      // 处理器执行成功，更新文件状态
      const updatedFileInfo = {
        ...fileInfo,
        status: FileUploadStatus.SUCCESS,
        processingProgress: 100,
        processingStatus: "completed" as const,
        processingMessage: "处理完成",
        currentProcessor: undefined,
        processingData: data
      };

      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.SUCCESS,
        processingProgress: 100,
        processingStatus: "completed",
        processingMessage: "处理完成",
        currentProcessor: undefined,
        processingData: data
      });

      // 触发处理完成回调
      options.callbacks?.onProcessCompleted?.(updatedFileInfo, data);

      // 触发完成回调
      triggerCompletionCallbacks(updatedFileInfo);
    },
    onProcessFailed: (fileInfo, error) => {
      // 处理器执行失败，更新文件状态为错误
      const updatedFileInfo = {
        ...fileInfo,
        status: FileUploadStatus.ERROR,
        processingStatus: "error" as const,
        processingMessage: error,
        currentProcessor: undefined,
        error
      };

      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.ERROR,
        processingStatus: "error",
        processingMessage: error,
        currentProcessor: undefined,
        error
      });

      // 触发处理失败回调
      options.callbacks?.onProcessError?.(updatedFileInfo, error);
    },
    onProgress: (fileInfo, processor, progress, message) => {
      // 更新处理进度 - progress 已经是百分比形式 (0-100)
      updateFileStatus(fileInfo.id, {
        processingProgress: Math.round(progress),
        currentProcessor: processor,
        processingMessage: message || `${processor} 处理中...`,
        [`${processor}Progress`]: progress / 100 // 归一化为 0-1 形式
      });
    }
  });

  // 初始化文件列表
  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      const uploadFileInfos: UploadFileInfo[] = initialFiles.map(
        (item, index) => convertToUploadFileInfo(item, "initial", index)
      );
      setFiles(uploadFileInfos);
    }
  }, [initialFiles]);

  // 使用 Map 来快速查找文件信息
  const fileMap = useMemo(() => {
    const map = new Map<string, UploadFileInfo>();
    files.forEach((file) => {
      map.set(file.id, file);
    });
    return map;
  }, [files]);

  // 根据 BatchItem 查找对应的 UploadFileInfo
  const findFileInfoByItem = useCallback(
    (item: BatchItem): UploadFileInfo | undefined => {
      // 首先尝试直接查找
      const fileInfo = fileMap.get(item.id);
      if (fileInfo) {
        return fileInfo;
      }

      // 如果直接查找失败，检查是否有替换映射
      const replaceId = itemIdToReplaceIdRef?.current?.get(item.id);
      if (replaceId) {
        return fileMap.get(replaceId);
      }

      return undefined;
    },
    [fileMap, itemIdToReplaceIdRef]
  );

  // 更新文件状态
  const updateFileStatus = useCallback(
    (
      fileId: string,
      updates: Partial<UploadFileInfo>
    ) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.id === fileId ? { ...f, ...updates } : f))
      );
    },
    []
  );

  // 获取文件信息
  const getFileInfo = useCallback(
    (id: string) => {
      return files.find((f) => f.id === id);
    },
    [files]
  );

  // 检查并触发批次完成回调
  const checkAndTriggerBatchCompletion = useCallback(() => {
    setFiles((prevFiles) => {
      const hasUploadingFiles = prevFiles.some(
        (f) => f.status === FileUploadStatus.UPLOADING
      );

      // 检查是否有文件还在处理中（上传中、待处理、处理中）
      const hasProcessingFiles = prevFiles.some(
        (f) => f.status === FileUploadStatus.PENDING ||
               f.status === FileUploadStatus.UPLOADED_PENDING_PROCESS ||
               f.status === FileUploadStatus.PROCESSING
      );

      // 只有当没有文件在上传且没有文件在处理时，才认为批次真正完成
      if (!hasUploadingFiles && !hasProcessingFiles) {
        setUploading?.(false);

        const results = prevFiles.map((f) => ({
          id: f.id,
          success: f.status === FileUploadStatus.SUCCESS,
          url: f.url,
          name: f.name,
          processingData: f.processingData,
          error: f.error,
          type: f.type,
          size: f.size,
        }));

        options.callbacks?.onBatchFinish?.(results);

        const successResults = results.filter((r) => r.success);
        if (successResults.length > 0) {
          options.callbacks?.onBatchSuccess?.(successResults);
        }
      }

      return prevFiles;
    });
  }, [options.callbacks, setUploading, setFiles]);

  // 触发完成回调
  const triggerCompletionCallbacks = useCallback(
    (fileInfo: UploadFileInfo) => {
      const result: UploadResult = {
        id: fileInfo.id,
        success: true,
        url: fileInfo.url,
        name: fileInfo.name,
        processingData: fileInfo.processingData,
        error: fileInfo.error,
        type: fileInfo.type,
        size: fileInfo.size,
      };
      options.callbacks?.onSuccess?.(result);
      options.callbacks?.onFinish?.(result);

      // 在文件完成后检查批次是否完成
      setTimeout(() => {
        checkAndTriggerBatchCompletion();
      }, 10);
    },
    [options.callbacks, checkAndTriggerBatchCompletion]
  );

  // 处理文件处理器逻辑，专注于文件处理器的执行
  const executeFileProcessors = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!fileInfo) return;

      // 更新为等待处理状态
      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.UPLOADED_PENDING_PROCESS,
        processingProgress: 0,
        processingStatus: "idle",
        processingMessage: "等待处理..."
      });

      try {
        // 开始处理前，更新状态为处理中
        const processingFileInfo = {
          ...fileInfo,
          status: FileUploadStatus.PROCESSING,
          processingStatus: "processing" as const,
          processingMessage: "开始处理文件...",
        };

        updateFileStatus(fileInfo.id, {
          status: FileUploadStatus.PROCESSING,
          processingStatus: "processing",
          processingMessage: "开始处理文件..."
        });

        // 触发处理开始回调
        options.callbacks?.onProcessStart?.(processingFileInfo);

        await fileProcessor.processFile(
          processingFileInfo,
        );
        // 处理器执行成功，onProcessed 回调会处理后续逻辑
      } catch (error) {
        // 处理器执行失败，onProcessFailed 回调会处理错误
        console.error("文件处理器执行失败:", error);
      }
    },
    [fileProcessor, updateFileStatus, options.callbacks]
  );

  // 从 BatchItem 创建 UploadFileInfo（简化版本）
  const createFileInfoFromItem = useCallback(
    (item: BatchItem): UploadFileInfo => {
      const file = item.file as File;
      const nameWithoutExtension = getFileNameWithoutExtension(file.name);
      const extension = file.name.split(".").pop() || "";

      return {
        id: item.id,
        file,
        name: file.name || "未命名文件",
        nameWithoutExtension,
        extension,
        size: file.size,
        type: file.type || getMimeTypeFromFilename(file.name),
        status: FileUploadStatus.PENDING,
        progress: 0,
      };
    },
    []
  );

  // 添加文件
  const addFile = useCallback((fileInfo: UploadFileInfo, replace = false) => {
    setFiles((prevFiles) => {
      const existingIndex = prevFiles.findIndex((f) => f.id === fileInfo.id);

      if (existingIndex !== -1) {
        // 文件已存在
        if (replace) {
          // 替换现有文件
          const newFiles = [...prevFiles];
          newFiles[existingIndex] = fileInfo;
          return newFiles;
        } else {
          // 不替换，保持原样
          return prevFiles;
        }
      } else {
        // 文件不存在，直接添加
        return [...prevFiles, fileInfo];
      }
    });
  }, []);

  // 清空文件列表
  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  // 移除文件
  const removeFile = useCallback((id: string) => {
    setFiles((prevFiles) => prevFiles.filter((f) => f.id !== id));
  }, []);

  return {
    files,
    setFiles,
    findFileInfoByItem,
    createFileInfoFromItem,
    updateFileStatus,
    addFile,
    clearFiles,
    removeFile,
    getFileInfo,
    triggerCompletionCallbacks,
    executeFileProcessors,
    checkAndTriggerBatchCompletion,
    // 处理器相关方法
    addProcessor: fileProcessor.addProcessor,
    removeProcessor: fileProcessor.removeProcessor,
    setProcessorEnabled: fileProcessor.setProcessorEnabled,
    getProcessors: fileProcessor.getProcessors,
    getEnabledProcessors: fileProcessor.getEnabledProcessors,
    hasProcessors: fileProcessor.hasProcessors,
  };
};

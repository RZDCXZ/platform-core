/**
 * 文件管理 Hook
 * 合并了文件列表管理和文件状态管理，提供统一的文件管理接口
 */

import { useCallback, useState, useEffect, useMemo } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type {
  UploadFileInfo,
  InitialFileInfo,
  UploadCallbacks,
} from "@/components/uploader/types";
import { convertToUploadFileInfo } from "@/components/uploader/utils";
import { getMimeTypeFromFilename } from "@/lib/file";
import { getFileNameWithoutExtension } from "@/lib/file/format/filename";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 文件管理选项
 */
export interface UseFileManagerOptions {
  /** 初始文件列表 */
  initialFiles?: InitialFileInfo[];
  /** 回调函数集合 */
  callbacks?: UploadCallbacks;
  /** 设置全局上传状态函数 */
  setUploading?: (uploading: boolean) => void;
}

/**
 * 文件管理 Hook
 * 提供文件列表的 CRUD 操作和状态管理，确保状态变更和回调触发的一致性
 */
export const useFileManager = (options: UseFileManagerOptions = {}) => {
  const { initialFiles, callbacks, setUploading: setGlobalUploading } = options;
  const [files, setFiles] = useState<UploadFileInfo[]>([]);

  // 初始化文件列表
  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      const uploadFileInfos: UploadFileInfo[] = initialFiles.map(
        (item, index) => convertToUploadFileInfo(item, "initial", index)
      );
      setFiles(uploadFileInfos);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 这里仅需要在初始挂载时运行
  }, []);

  // 使用 Map 来快速查找文件信息
  const fileMap = useMemo(() => {
    const map = new Map<string, UploadFileInfo>();
    files.forEach((file) => {
      map.set(file.id, file);
    });
    return map;
  }, [files]);

  /**
   * 根据 ID 获取文件信息
   */
  const getFileInfo = useCallback(
    (id: string) => {
      return fileMap.get(id);
    },
    [fileMap]
  );

  /**
   * 根据 BatchItem 查找对应的 UploadFileInfo
   */
  const findFileInfoByItem = useCallback(
    (item: BatchItem): UploadFileInfo | undefined => {
      return fileMap.get(item.id);
    },
    [fileMap]
  );

  /**
   * 从 BatchItem 创建 UploadFileInfo
   */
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

  /**
   * 更新文件信息
   */
  const updateFile = useCallback(
    (fileId: string, updates: Partial<UploadFileInfo>) => {
      setFiles((prevFiles) =>
        prevFiles.map((f) => (f.id === fileId ? { ...f, ...updates } : f))
      );
    },
    []
  );

  /**
   * 添加文件到列表
   */
  const addFile = useCallback(
    (fileInfo: UploadFileInfo, replace = false) => {
      setFiles((prevFiles) => {
        const existingIndex = prevFiles.findIndex((f) => f.id === fileInfo.id);

        if (existingIndex !== -1) {
          // 文件已存在
          if (replace) {
            // 替换现有文件信息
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

      // 触发添加回调
      callbacks?.onAdd?.(fileInfo);
    },
    [callbacks]
  );

  /**
   * 移除文件
   */
  const removeFile = useCallback(
    (fileId: string) => {
      const fileInfo = getFileInfo(fileId);
      if (fileInfo) {
        // 触发删除回调
        callbacks?.onRemove?.(fileInfo);
      }

      setFiles((prevFiles) => prevFiles.filter((f) => f.id !== fileId));
    },
    [getFileInfo, callbacks]
  );

  /**
   * 清空文件列表
   */
  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  /**
   * 获取成功的文件
   */
  const getSuccessFiles = useCallback(() => {
    return files.filter((f) => f.status === FileUploadStatus.SUCCESS);
  }, [files]);

  /**
   * 检查是否有上传中的文件
   */
  const hasUploadingFiles = useCallback(() => {
    return files.some((f) => f.status === FileUploadStatus.UPLOADING);
  }, [files]);

  /**
   * 检查是否有处理中的文件
   */
  const hasProcessingFiles = useCallback(() => {
    return files.some(
      (f) => f.status === FileUploadStatus.PENDING ||
             f.status === FileUploadStatus.UPLOADED_PENDING_PROCESS ||
             f.status === FileUploadStatus.PROCESSING
    );
  }, [files]);

  // =================== 状态管理方法 ===================

  /**
   * 设置文件为上传中状态
   */
  const setFileUploading = useCallback(
    (fileId: string) => {
      const fileInfo = getFileInfo(fileId);
      if (fileInfo) {
        updateFile(fileId, {
          status: FileUploadStatus.UPLOADING,
          progress: 0,
        });
      }
    },
    [updateFile, getFileInfo]
  );

  /**
   * 更新上传进度
   */
  const updateProgress = useCallback(
    (fileId: string, progress: number) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, { progress });
    },
    [updateFile, getFileInfo]
  );

  /**
   * 设置文件为上传成功状态
   */
  const setSuccess = useCallback(
    (fileId: string, url?: string, additionalData?: Record<string, unknown>, shouldCallback = true) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      const updates: Partial<UploadFileInfo> = {
        status: FileUploadStatus.SUCCESS,
        progress: 100,
        url,
        error: undefined,
      };

      // 合并额外数据
      if (additionalData) {
        updates.metadata = {
          ...fileInfo.metadata,
          ...additionalData,
        };
      }

      updateFile(fileId, updates);

      if (shouldCallback) {
        // 获取更新后的文件信息并触发成功回调
        const updatedFileInfo = {
          ...fileInfo,
          ...updates,
        };
        callbacks?.onSuccess?.(updatedFileInfo);
        // 检查并触发批次完成回调
        setTimeout(() => {
          if (!hasUploadingFiles() && !hasProcessingFiles()) {
            setGlobalUploading?.(false);

            // 获取所有成功的文件并触发批次成功回调
            const successResults = getSuccessFiles();
            if (successResults.length > 0) {
              callbacks?.onBatchSuccess?.(successResults);
            }
          }
        }, 10);
      }
    },
    [updateFile, getFileInfo, callbacks, hasUploadingFiles, hasProcessingFiles, setGlobalUploading, getSuccessFiles]
  );

  /**
   * 设置文件为错误状态
   */
  const setError = useCallback(
    (fileId: string, error: string) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, {
        status: FileUploadStatus.ERROR,
        error,
      });
    },
    [updateFile, getFileInfo]
  );

  /**
   * 设置文件为处理中状态
   */
  const setProcessing = useCallback(
    (fileId: string, message?: string, progress?: number) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, {
        status: FileUploadStatus.PROCESSING,
        processing: {
          ...fileInfo.processing,
          status: "processing" as const,
          message: message || "正在处理文件...",
          progress: progress ?? fileInfo.processing?.progress ?? 0,
        },
      });
    },
    [updateFile, getFileInfo]
  );

  /**
   * 设置文件为取消状态
   */
  const setCancelled = useCallback(
    (fileId: string, reason = "用户取消") => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, {
        status: FileUploadStatus.CANCELLED,
        error: reason,
      });
    },
    [updateFile, getFileInfo]
  );

  /**
   * 设置文件为校验失败状态
   */
  const setValidationFailed = useCallback(
    (fileId: string, error: string) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, {
        status: FileUploadStatus.ERROR,
        error,
      });

      // 触发校验失败回调
      callbacks?.onValidationFailed?.({
        ...fileInfo,
        status: FileUploadStatus.ERROR,
        error,
      }, error);
    },
    [updateFile, getFileInfo, callbacks]
  );

  return {
    // 基础数据
    files,

    // 查询操作
    getFileInfo,
    findFileInfoByItem,
    getSuccessFiles,

    // 状态检查
    hasUploadingFiles,
    hasProcessingFiles,

    // CRUD 操作
    updateFile,
    addFile,
    removeFile,
    clearFiles,

    // 工具方法
    createFileInfoFromItem,

    // 状态管理方法
    setFileUploading,
    updateProgress,
    setSuccess,
    setError,
    setProcessing,
    setValidationFailed,
    setCancelled,
  };
};

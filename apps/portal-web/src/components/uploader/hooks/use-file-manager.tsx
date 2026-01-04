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
import { getFileExtension } from "@/lib/file/types";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 文件管理选项
 */
export interface UseFileManagerOptions {
  /** 初始文件列表 (可以是 URL 字符串数组或文件信息对象数组) */
  initialFiles?: (string | InitialFileInfo)[];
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
        (item, index) => convertToUploadFileInfo(item, "initial", index),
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
    [fileMap],
  );

  /**
   * 从 BatchItem 创建 UploadFileInfo
   */
  const createFileInfoFromItem = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
    (item: BatchItem, userData?: any): UploadFileInfo => {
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
        metadata: userData
          ? {
              userData,
            }
          : undefined,
      };
    },
    [],
  );

  /**
   * 更新文件信息
   * 支持可选的回调函数来处理更新后的逻辑
   */
  const updateFile = useCallback(
    (fileId: string, updates: Partial<UploadFileInfo>) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      setFiles((prevFiles) => {
        return prevFiles.map((f) =>
          f.id === fileId ? { ...f, ...updates } : f,
        );
      });
    },
    [getFileInfo],
  );

  /**
   * 添加文件到列表
   * 支持可选的回调函数来处理添加后的逻辑
   */
  const addFile = useCallback((fileInfo: UploadFileInfo, replace = false) => {
    setFiles((prevFiles) => {
      const existingIndex = prevFiles.findIndex((f) => f.id === fileInfo.id);
      let updatedFiles: UploadFileInfo[];

      if (existingIndex !== -1) {
        // 文件已存在
        if (replace) {
          // 替换现有文件信息
          updatedFiles = [...prevFiles];
          updatedFiles[existingIndex] = fileInfo;
        } else {
          // 不替换，保持原样
          updatedFiles = prevFiles;
        }
      } else {
        // 文件不存在，直接添加
        updatedFiles = [...prevFiles, fileInfo];
      }

      return updatedFiles;
    });
  }, []);

  /**
   * 批次检查辅助函数
   * 检查是否应该触发批次成功回调
   */
  const checkAndTriggerBatchSuccess = useCallback(
    (updatedFiles: UploadFileInfo[]) => {
      const hasUploading = updatedFiles.some(
        (f) => f.status === FileUploadStatus.UPLOADING,
      );
      const hasProcessing = updatedFiles.some(
        (f) =>
          f.status === FileUploadStatus.PENDING ||
          f.status === FileUploadStatus.UPLOADED_PENDING_PROCESS ||
          f.status === FileUploadStatus.PROCESSING,
      );

      // 如果没有上传中或处理中的文件，触发批次完成
      if (!hasUploading && !hasProcessing) {
        setGlobalUploading?.(false);

        // 获取所有成功的文件并触发批次成功回调
        const successResults = updatedFiles.filter(
          (f) => f.status === FileUploadStatus.SUCCESS,
        );
        if (successResults.length > 0) {
          callbacks?.onBatchSuccess?.(successResults);
        }
      }
    },
    [setGlobalUploading, callbacks],
  );

  /**
   * 高级添加文件方法，支持字符串URL和文件信息对象
   * 这个方法提供了更丰富的功能，包括更新模式和自动转换
   */
  const addFileAdvanced = useCallback(
    (fileData: string | InitialFileInfo, update = false) => {
      let uploadFileInfo: UploadFileInfo;
      let updatedFiles = [...files];
      if (update) {
        // 更新模式：需要获取现有文件信息并合并
        const fileInfo =
          typeof fileData === "string" ? { url: fileData } : fileData;
        const existingFile = fileInfo.id ? getFileInfo(fileInfo.id) : undefined;
        if (existingFile) {
          // 合并现有文件信息和新提供的信息，只更新用户提供的字段
          uploadFileInfo = {
            ...existingFile,
            // 只更新用户明确提供的字段
            ...(fileInfo.url !== undefined && { url: fileInfo.url }),
            ...(fileInfo.name !== undefined && {
              name: fileInfo.name,
              nameWithoutExtension:
                fileInfo.nameWithoutExtension ||
                fileInfo.name.replace(/\.[^/.]+$/, ""),
              extension: fileInfo.extension || getFileExtension(fileInfo.name),
            }),
            ...(fileInfo.nameWithoutExtension !== undefined && {
              nameWithoutExtension: fileInfo.nameWithoutExtension,
            }),
            ...(fileInfo.extension !== undefined && {
              extension: fileInfo.extension,
            }),
            ...(fileInfo.size !== undefined && { size: fileInfo.size }),
            ...(fileInfo.type !== undefined && { type: fileInfo.type }),
            ...(fileInfo.error !== undefined && { error: fileInfo.error }),
            ...(fileInfo.metadata !== undefined && {
              metadata: { ...existingFile.metadata, ...fileInfo.metadata },
            }),
          };
          updatedFiles = [...files].map((f) =>
            f.id === uploadFileInfo.id ? uploadFileInfo : f,
          );
        } else {
          // 如果现有文件不存在，回退到创建新文件
          uploadFileInfo = convertToUploadFileInfo(fileData, "added");
          updatedFiles.push(uploadFileInfo);
        }
      } else {
        // 添加模式：直接转换
        uploadFileInfo = convertToUploadFileInfo(fileData, "added");
        updatedFiles.push(uploadFileInfo);
      }

      // 使用基础的 addFile 方法
      addFile(uploadFileInfo, update);
      // 触发回调
      callbacks?.onSuccess?.(uploadFileInfo);
      checkAndTriggerBatchSuccess(updatedFiles);
      return uploadFileInfo;
    },
    [addFile, callbacks, checkAndTriggerBatchSuccess, files, getFileInfo],
  );

  /**
   * 移除文件
   */
  const removeFile = useCallback(
    (fileId: string) => {
      setFiles((prevFiles) => prevFiles.filter((f) => f.id !== fileId));
      const fileInfo = getFileInfo(fileId);
      if (fileInfo) {
        callbacks?.onRemove?.(fileInfo);
      }
    },
    [callbacks, getFileInfo],
  );

  /**
   * 清空文件列表
   */
  const clearFiles = useCallback(() => {
    setFiles([]);
    setGlobalUploading?.(false);
  }, [setGlobalUploading]);

  // =================== 状态管理方法 ===================

  /**
   * 设置文件为上传中状态
   */
  const setFileUploading = useCallback(
    (fileId: string) => {
      updateFile(fileId, {
        status: FileUploadStatus.UPLOADING,
        progress: 0,
      });
    },
    [updateFile],
  );

  /**
   * 更新上传进度
   */
  const updateProgress = useCallback(
    (fileId: string, progress: number) => {
      updateFile(fileId, { progress });
    },
    [updateFile],
  );

  /**
   * 设置文件为上传成功状态
   */
  const setSuccess = useCallback(
    (
      fileId: string,
      url?: string,
      additionalData?: Record<string, unknown>,
      shouldCallback = true,
    ) => {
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

      // 使用统一的更新函数
      updateFile(fileId, updates);

      // 触发回调
      if (shouldCallback) {
        try {
          callbacks?.onSuccess?.({
            ...fileInfo,
            ...updates,
          } as UploadFileInfo);
        } catch (error) {
          console.error("onSuccess 回调执行失败:", error);
          // 不要让回调中的错误影响整个上传流程
        }
        const updatedFiles = files.map((f) =>
          f.id === fileId ? { ...f, ...updates } : f,
        );
        try {
          checkAndTriggerBatchSuccess(updatedFiles);
        } catch (error) {
          console.error("checkAndTriggerBatchSuccess 执行失败:", error);
        }
      }
    },
    [callbacks, checkAndTriggerBatchSuccess, files, getFileInfo, updateFile],
  );

  /**
   * 设置文件为错误状态
   */
  const setError = useCallback(
    (fileId: string, error: string) => {
      updateFile(fileId, {
        status: FileUploadStatus.ERROR,
        error,
      });
    },
    [updateFile],
  );

  /**
   * 设置文件为处理中状态
   */
  const setProcessing = useCallback(
    (fileId: string) => {
      const fileInfo = getFileInfo(fileId);
      if (!fileInfo) return;

      updateFile(fileId, {
        status: FileUploadStatus.PROCESSING,
      });
    },
    [updateFile, getFileInfo],
  );

  /**
   * 设置文件为取消状态
   */
  const setCancelled = useCallback(
    (fileId: string, reason = "用户取消") => {
      updateFile(fileId, {
        status: FileUploadStatus.CANCELLED,
        error: reason,
      });
    },
    [updateFile],
  );

  /**
   * 设置文件为校验失败状态
   */
  const setValidationFailed = useCallback(
    (fileId: string, error: string) => {
      updateFile(fileId, {
        status: FileUploadStatus.ERROR,
        error,
      });
    },
    [updateFile],
  );

  return {
    // 基础数据
    files,

    // 查询操作
    getFileInfo,

    // CRUD 操作
    updateFile, // 统一的文件状态更新函数，支持可选回调
    addFile,
    addFileAdvanced, // 新增的高级添加方法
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

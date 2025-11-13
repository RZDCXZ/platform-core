import { useCallback, useState, useEffect, useMemo } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type {
  UploadFileInfo,
  UploadContextOptions,
} from "@/components/uploader/types";
import { convertToUploadFileInfo } from "@/components/uploader/utils";
import { getMimeTypeFromFilename } from "@/lib/file";
import { getFileNameWithoutExtension } from "@/lib/file/format/filename";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 文件管理相关的 Hook
 * 处理文件列表的增删改查、状态更新等操作
 * 新版本：集成可插拔处理器系统
 */
export const useFileManagement = (
  options: UploadContextOptions = {},
  setUploading?: (uploading: boolean) => void
) => {
  const { initialFiles } = options;
  const [files, setFiles] = useState<UploadFileInfo[]>([]);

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

        const successResults = prevFiles.filter((f) => f.status === FileUploadStatus.SUCCESS);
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
      options.callbacks?.onSuccess?.(fileInfo);

      // 在文件完成后检查批次是否完成
      setTimeout(() => {
        checkAndTriggerBatchCompletion();
      }, 10);
    },
    [options.callbacks, checkAndTriggerBatchCompletion]
  );

  // 初始化文件列表
  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      const uploadFileInfos: UploadFileInfo[] = initialFiles.map(
        (item, index) => convertToUploadFileInfo(item, "initial", index)
      );
      setFiles(uploadFileInfos);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 这里仅需要在初始挂载时运行，避免外部因为 initialFiles 变化导致重复设置
  }, []);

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
      // 直接根据 ID 查找
      return fileMap.get(item.id);
    },
    [fileMap]
  );

  // 获取文件信息
  const getFileInfo = useCallback(
    (id: string) => {
      return files.find((f) => f.id === id);
    },
    [files]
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

  // 添加文件到内部列表，如果文件已存在可选择更新
  const addFileToList = useCallback((fileInfo: UploadFileInfo, update = false) => {
    setFiles((prevFiles) => {
      const existingIndex = prevFiles.findIndex((f) => f.id === fileInfo.id);

      if (existingIndex !== -1) {
        // 文件已存在
        if (update) {
          // 更新现有文件信息
          const newFiles = [...prevFiles];
          newFiles[existingIndex] = fileInfo;
          return newFiles;
        } else {
          // 不更新，保持原样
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
    addFileToList,
    clearFiles,
    removeFile,
    getFileInfo,
    triggerCompletionCallbacks,
    checkAndTriggerBatchCompletion,
  };
};

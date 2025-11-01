import { useCallback, useState, useEffect, useMemo } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type {
  UploadFileInfo,
  UploadContextOptions,
} from "@/components/uploader/types";
import {
  convertToUploadFileInfo,
} from "@/components/uploader/utils";
import { getMimeTypeFromFilename } from "@/lib/file";
import { getFileNameWithoutExtension } from "@/lib/file/format/filename";
import { generateFilePreview } from "@/lib/file/url/preview";

import type { BatchItem } from "@rpldy/uploady";

/**
 * 文件管理相关的 Hook
 * 处理文件列表的增删改查、状态更新等操作
 */
export const useFileManagement = (
  options: UploadContextOptions = {},
  itemIdToReplaceIdRef?: React.RefObject<Map<string, string>>
) => {
  const { initialFiles } = options;
  const [files, setFiles] = useState<UploadFileInfo[]>([]);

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

  // 根据 BatchItem 创建文件信息
  const createFileInfoFromItem = useCallback(
    async (item: BatchItem): Promise<UploadFileInfo> => {
      const file = item.file as File;
      const preview = await generateFilePreview(file).catch(() => "");
      return {
        id: item.id,
        file,
        name: file.name || "未命名文件",
        nameWithoutExtension: getFileNameWithoutExtension(file.name),
        extension: file.name.split(".").pop() || "",
        size: file.size,
        type: file.type || getMimeTypeFromFilename(file.name),
        status: FileUploadStatus.PENDING,
        progress: 0,
        previewUrl: preview,
      };
    },
    []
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

  // 获取文件信息
  const getFileInfo = useCallback(
    (id: string) => {
      return files.find((f) => f.id === id);
    },
    [files]
  );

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
  };
};

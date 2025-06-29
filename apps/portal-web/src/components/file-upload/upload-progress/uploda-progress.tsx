/* eslint-disable @typescript-eslint/no-unnecessary-condition -- 历史遗留问题 */
"use client";

import {
  FILE_STATES,
  useBatchAddListener,
  useItemFinalizeListener,
  useItemProgressListener,
} from "@rpldy/uploady";
import { useEffect } from "react";

import type {
  ListType,
  UploadFile,
  UploadMediaCustomAction,
  UploadResponse,
  UploadsState,
} from "@/components/file-upload/types";
import { useFileUpload } from "@/components/file-upload/use-file-upload";

import { FileList } from "./file-list";
import { MediaCardList } from "./media-card-list";

interface UploadProgressProps {
  onUploadDone?: (files: UploadFile[]) => void;
  onDelete?: (file: UploadFile) => void;
  uploads: UploadsState;
  setUploads: React.Dispatch<React.SetStateAction<UploadsState>>;
  listType?: ListType;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  fileThumbnailClassName?: string;
  filePreviewClassName?: string;
  uploadMediaCustomActions?: UploadMediaCustomAction[];
}

export function UploadProgress({
  uploads,
  setUploads,
  listType = "file",
  uploadItemClassName,
  uploadItemPreviewClassName,
  fileThumbnailClassName,
  filePreviewClassName,
  uploadMediaCustomActions,
  onUploadDone,
  onDelete,
}: UploadProgressProps) {
  const { replaceFileId, setReplaceFileId } = useFileUpload();
  // 添加新文件（上传前展示）
  useBatchAddListener((batch) => {
    setUploads((prevUploads) => {
      const newUploads = { ...prevUploads };
      batch.items.forEach((item) => {
        const id = replaceFileId || item.id;
        if (item.file) {
          // 特殊处理 riv 文件的 mimeType
          let mimeType = item.file.type;
          if (!mimeType && item.file.name.toLowerCase().endsWith(".riv")) {
            mimeType = "application/rive";
          }
          newUploads[id] = {
            name: item.file.name || "未知文件",
            progress: [0],
            state: item.state,
            mimeType,
            extension: item.file.name.split(".")[1] ?? "",
            size: item.file.size,
            nameWithoutExtension: item.file.name
              .split(".")
              .slice(0, -1)
              .join("."),
          };
        } else if (item.url) {
          const fileName = item.url.split("/").pop() || "未知文件";
          // 特殊处理 riv 文件的 mimeType
          let mimeType = "";
          if (fileName.toLowerCase().endsWith(".riv")) {
            mimeType = "application/rive";
          }
          newUploads[id] = {
            name: fileName,
            progress: [0],
            state: item.state,
            mimeType, // URL 无法推断 mimeType
            extension: item.url.split(".").pop() || "",
            size: 0, // URL 没有实际大小，或者根据需要修改
            nameWithoutExtension:
              fileName.split(".").slice(0, -1).join(".") || "未知文件",
          };
        }
      });
      return newUploads;
    });
  });

  // 上传进度
  const progressData = useItemProgressListener();
  useEffect(() => {
    if (!progressData?.completed) return;
    setUploads((prevUploads) => {
      const id = replaceFileId || progressData.id;
      const upload = prevUploads[id];
      if (
        !upload ||
        upload.state === FILE_STATES.FINISHED ||
        upload.state === FILE_STATES.ERROR
      )
        return prevUploads;
      return {
        ...prevUploads,
        [id]: {
          ...upload,
          progress: [...upload.progress, progressData.completed],
          state: progressData.state,
        },
      };
    });
  }, [progressData, replaceFileId, setUploads]);

  // 单个上传完成
  useItemFinalizeListener((item) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 返回结构是约束好的
    const uploadResponse = item.uploadResponse?.data as
      | UploadResponse
      | undefined;

    const id = replaceFileId || item.id;
    setUploads((prevUploads) => {
      const updatedUploads = {
        ...prevUploads,
        [id]: {
          ...(prevUploads[id] || {
            name: item.file.name || "未知文件",
            progress: [100],
          }),
          state: item.state,
          success: uploadResponse?.success,
          url: uploadResponse?.data?.url,
          error: uploadResponse?.error,
          hash: uploadResponse?.data?.hash,
        },
      };

      // ✅ 检查是否全部上传完成
      const allDone = Object.values(updatedUploads).every(
        (file) => file.state === FILE_STATES.FINISHED,
      );

      if (allDone) {
        const values = Object.values(updatedUploads);
        const successFiles: UploadFile[] = values
          .filter((_item) => _item.success && _item.url)
          .map((_item) => {
            // 特殊处理 riv 文件的 mimeType
            let mimeType = _item.mimeType;
            if (
              !mimeType &&
              (_item.name || _item.url || "").toLowerCase().endsWith(".riv")
            ) {
              mimeType = "application/rive";
            }
            return {
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- item.url 经过处理一定有值
              url: _item.url!,
              name: _item.name,
              mimeType,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 忽略
              extension: _item.extension,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 忽略
              size: _item.size,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 忽略
              nameWithoutExtension: _item.nameWithoutExtension,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 忽略
              hash: _item.hash,
            };
          });
        onUploadDone?.(successFiles);
      }

      return updatedUploads;
    });
    if (replaceFileId) {
      setReplaceFileId("");
    }
  });

  // 删除文件
  const handleDelete = (id: string) => {
    const file = uploads[id];
    setUploads((prev) => {
      const next = { ...prev };
      const { [id]: _, ...rest } = next; // eslint-disable-line @typescript-eslint/no-unused-vars -- _ 是占位符
      return rest;
    });
    if (onDelete && file?.url) {
      // 特殊处理 riv 文件的 mimeType
      let mimeType = file.mimeType;
      if (!mimeType && (file.name || file.url).toLowerCase().endsWith(".riv")) {
        mimeType = "application/rive";
      }
      onDelete({
        url: file.url,
        name: file.name,
        mimeType,
        extension: file.extension,
        size: file.size,
        nameWithoutExtension: file.nameWithoutExtension,
      });
    }
  };
  if (listType === "file") {
    return (
      <FileList
        onDelete={handleDelete}
        uploadItemClassName={uploadItemClassName}
        uploads={uploads}
      />
    );
  }
  return (
    <MediaCardList
      customActions={uploadMediaCustomActions}
      onDelete={handleDelete}
      uploadItemClassName={uploadItemClassName}
      uploadItemPreviewClassName={uploadItemPreviewClassName}
      fileThumbnailClassName={fileThumbnailClassName}
      filePreviewClassName={filePreviewClassName}
      uploads={uploads}
    />
  );
}

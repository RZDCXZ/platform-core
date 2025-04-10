"use client";

import { useEffect } from "react";

import {
  FILE_STATES,
  useBatchAddListener,
  useItemFinalizeListener,
  useItemProgressListener,
} from "@rpldy/uploady";

import type {
  ListType,
  UploadFile,
  UploadMediaCustomAction,
  UploadResponse,
  UploadsState,
} from "../types";
import { useFileUpload } from "../use-file-upload";

import { FileList } from "./file-list";
import { MediaCardList } from "./media-card-list";

interface UploadProgressProps {
  onUploadDone?: (files: UploadFile[]) => void;
  uploads: UploadsState;
  setUploads: React.Dispatch<React.SetStateAction<UploadsState>>;
  listType?: ListType;
  uploadItemClassName?: string;
  uploadMediaCustomActions?: UploadMediaCustomAction[];
}

export function UploadProgress({
  uploads,
  setUploads,
  listType = "file",
  uploadItemClassName,
  uploadMediaCustomActions
}: UploadProgressProps) {
  const { replaceFileId, setReplaceFileId } = useFileUpload();
  // 添加新文件（上传前展示）
  useBatchAddListener((batch) => {
    setUploads((prevUploads) => {
      const newUploads = { ...prevUploads };
      batch.items.forEach((item) => {
        const id = replaceFileId || item.id;
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 通过 URL 上传时，file 是 undefind
        if (item.file) {
          newUploads[id] = {
            name: item.file.name || "未知文件",
            progress: [0],
            state: item.state,
            mimeType: item.file.type,
            extension: item.file.name.split(".")[1] ?? "",
            size: item.file.size,
            nameWithoutExtension: item.file.name
              .split(".")
              .slice(0, -1)
              .join("."),
          };
        } else if (item.url) {
          newUploads[id] = {
            name: item.url.split("/").pop() || "未知文件",
            progress: [0],
            state: item.state,
            mimeType: "", // URL 无法推断 mimeType
            extension: item.url.split(".").pop() || "",
            size: 0, // URL 没有实际大小，或者根据需要修改
            nameWithoutExtension:
              item.url.split("/").pop()?.split(".").slice(0, -1).join(".") ||
              "未知文件",
          };
        }
      });
      return newUploads;
    });
  });

  // 上传进度
  const progressData = useItemProgressListener();
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- progressData 可能为 undefined
    if (!progressData || !progressData.completed) return;
    setUploads((prevUploads) => {
      const id = replaceFileId || progressData.id;
      const upload = prevUploads[id];
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- upload 可能为 undefined
      if (!upload || upload.state === FILE_STATES.FINISHED || upload.state === FILE_STATES.ERROR) return prevUploads;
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
    setUploads((prevUploads) => ({
      ...prevUploads,
      [id]: {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- prevUploads[item.id] 可能为 undefined
        ...(prevUploads[id] || {
          name: item.file.name || "未知文件",
          progress: [100],
        }),
        state: item.state,
        success: uploadResponse?.success,
        url: uploadResponse?.data?.url,
        error: uploadResponse?.error,
      },
    }));
    if (replaceFileId) {
      setReplaceFileId("");
    }
  });

  // 删除文件
  const handleDelete = (id: string) => {
    setUploads((prev) => {
      const next = { ...prev };
      const { [id]: _, ...rest } = next;
      return rest;
    });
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
      uploads={uploads}
    />
  );
}

"use client";

import {
  FILE_STATES,
  useBatchAddListener,
  useBatchStartListener,
  useItemFinalizeListener,
  useItemProgressListener,
} from "@rpldy/uploady";
import { useEffect } from "react";

import { MIME_TYPE_MAP } from "@/components/file-upload/constants";
import type {
  ListType,
  UploadFile,
  UploadMediaCustomAction,
  UploadResponse,
  UploadsState,
} from "@/components/file-upload/types";
import { UrlFileInfoResolver } from "@/components/file-upload/url-resolver";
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
  downloadFile?: boolean; // Whether to download URL files to get detailed info (size, hash), default false
  iconClassName?: string;
  overlayClassName?: string;
  disabled?: boolean;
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
  downloadFile = false,
  iconClassName,
  overlayClassName,
  disabled = false,
}: UploadProgressProps) {
  const { replaceFileId, setReplaceFileId } = useFileUpload();
  // 添加新文件（上传前展示）
  useBatchAddListener(async (batch) => {
    const newUploads: UploadsState = {};

    // 处理每个批次中的项目
    for (const item of batch.items) {
      const id = replaceFileId || item.id;

      if (item.file) {
        // 文件上传：增强MIME类型推断
        const file = item.file;
        const name = file.name || "未知文件";
        const extension = name.split(".").pop()?.toLowerCase() || "";
        const nameWithoutExtension = name.split(".").slice(0, -1).join(".");

        // 如果浏览器无法识别MIME类型或识别为通用类型，尝试根据扩展名推断
        let mimeType = file.type;
        if (!mimeType || mimeType.includes("octet-stream")) {
          const inferredType =
            MIME_TYPE_MAP[extension] || mimeType || MIME_TYPE_MAP.default;
          mimeType = inferredType;
        }

        // 对riv类型进行二次确认
        if (extension === "riv" && mimeType !== MIME_TYPE_MAP.riv) {
          mimeType = MIME_TYPE_MAP.riv;
        }

        newUploads[id] = {
          name,
          progress: [0],
          state: item.state,
          mimeType,
          extension,
          size: file.size,
          nameWithoutExtension,
        };
      } else if (item.url) {
        // URL输入：使用UrlFileInfoResolver获取完整信息
        try {
          // 如果需要下载文件，先设置初始状态并提供进度回调
          if (downloadFile) {
            newUploads[id] = {
              name: item.url.split("/").pop() || "未知文件",
              progress: [0],
              state: FILE_STATES.UPLOADING,
              mimeType: "",
              extension: "",
              size: 0,
              nameWithoutExtension: "",
            };

            // 立即更新状态以显示下载开始
            setUploads((prevUploads) => ({
              ...prevUploads,
              [id]: newUploads[id],
            }));
          }

          const resolvedFile = await UrlFileInfoResolver.resolveFromUrl(
            item.url,
            {
              downloadFile,
              onProgress: downloadFile
                ? (loaded: number, total: number) => {
                    if (total > 0) {
                      const progressPercent = Math.round(
                        (loaded / total) * 100,
                      );
                      setUploads((prevUploads) => ({
                        ...prevUploads,
                        [id]: {
                          ...prevUploads[id],
                          progress: [progressPercent],
                        },
                      }));
                    }
                  }
                : undefined,
            },
          );

          newUploads[id] = {
            name: resolvedFile.name || "未知文件",
            progress: [100], // URL直接完成
            state: FILE_STATES.FINISHED,
            success: true,
            url: resolvedFile.url,
            mimeType: resolvedFile.mimeType || "",
            extension: resolvedFile.extension || "",
            size: resolvedFile.size || 0,
            nameWithoutExtension: resolvedFile.nameWithoutExtension || "",
            hash: resolvedFile.hash || "",
          };
        } catch (error) {
          // 解析失败时的回退处理 - 直接更新UI状态，不继续uploady流水线
          const fileName = item.url.split("/").pop() || "未知文件";
          const extension = fileName.split(".").pop()?.toLowerCase() || "";
          const nameWithoutExtension =
            fileName.split(".").slice(0, -1).join(".") || "未知文件";

          // 直接更新uploads状态，不加入newUploads（避免进入uploady流水线）
          setUploads((prevUploads) => ({
            ...prevUploads,
            [id]: {
              name: fileName,
              progress: [0],
              state: FILE_STATES.ERROR,
              success: false,
              mimeType: "",
              extension,
              size: 0,
              nameWithoutExtension,
              error: {
                code: "URL_RESOLVE_FAILED",
                message: "无法解析URL文件信息",
              },
            },
          }));

          // 跳过这个item，不加入newUploads
          continue;
        }
      }
    }

    // 批量更新状态并检查URL输入是否需要立即触发回调
    setUploads((prevUploads) => {
      const updatedUploads = {
        ...prevUploads,
        ...newUploads,
      };

      // 检查是否有成功的URL输入需要立即触发回调
      const hasSuccessfulUrlInputs = Object.values(newUploads).some(
        (upload) =>
          upload.state === FILE_STATES.FINISHED && upload.success && upload.url,
      );

      if (hasSuccessfulUrlInputs) {
        // 检查是否全部上传完成（包括新添加的URL输入）
        const allDone = Object.values(updatedUploads).every(
          (file) => file.state === FILE_STATES.FINISHED,
        );

        if (allDone) {
          const values = Object.values(updatedUploads);
          const successFiles: UploadFile[] = values
            .filter((_item) => _item.success && _item.url)
            .map((_item) => ({
              url: _item.url!,
              name: _item.name,
              mimeType: _item.mimeType,
              extension: _item.extension,
              size: _item.size,
              nameWithoutExtension: _item.nameWithoutExtension,
              hash: _item.hash,
            }));

          // 异步触发回调以避免状态更新冲突
          setTimeout(() => {
            onUploadDone?.(successFiles);
          }, 0);
        }
      }

      return updatedUploads;
    });
  });

  // 在上传开始前过滤掉错误的item
  useBatchStartListener(async (batch) => {
    // 过滤掉需要跳过的item
    const validItems = [];
    const errorItemIds = new Set();

    for (const item of batch.items) {
      const id = replaceFileId || item.id;

      // 检查uploads状态中是否已经标记为ERROR
      if (uploads[id]?.state === FILE_STATES.ERROR) {
        errorItemIds.add(id);
        continue;
      }

      // 对于URL类型的item，无论成功还是失败都跳过（URL在BatchAdd阶段已经处理完成）
      if (item.url) {
        errorItemIds.add(id);
        continue;
      }

      validItems.push(item);
    }

    // 如果有item需要跳过，更新batch
    if (errorItemIds.size > 0) {
      return {
        items: validItems,
      };
    }

    return undefined; // 不修改batch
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
          .map((_item) => ({
            url: _item.url!,
            name: _item.name,
            mimeType: _item.mimeType,
            extension: _item.extension,
            size: _item.size,
            nameWithoutExtension: _item.nameWithoutExtension,
            hash: _item.hash,
          }));
        // 异步触发回调以避免状态更新冲突
        setTimeout(() => {
          onUploadDone?.(successFiles);
        }, 0);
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
      onDelete({
        url: file.url,
        name: file.name,
        mimeType: file.mimeType,
        extension: file.extension,
        size: file.size,
        nameWithoutExtension: file.nameWithoutExtension,
        hash: file.hash,
      });
    }
  };
  if (listType === "file") {
    return (
      <FileList
        onDelete={handleDelete}
        uploadItemClassName={uploadItemClassName}
        uploads={uploads}
        disabled={disabled}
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
      iconClassName={iconClassName}
      overlayClassName={overlayClassName}
      uploads={uploads}
      disabled={disabled}
    />
  );
}

"use client";

import { FILE_STATES, Uploady, type UploadyProps } from "@rpldy/uploady";
import { useEffect, useMemo, useState } from "react";

import { getFileNameUUID } from "@/lib/s3";
import { cn } from "@/lib/utils";

import { send } from "./sender";
import { UploadInput } from "./upload-input";
import { UploadProgress } from "./upload-progress";
import { UrlFileInfoResolver } from "./url-resolver";
import { FileUploadProvider } from "./use-file-upload";

import type {
  Plugin,
  ListType,
  UploadFile,
  UploadMode,
  UploadsState,
} from "./types";
import type { HTMLAttributes } from "react";

// 拓展允许上传的音频文件格式
const AUDIO_EXTENSIONS = [".m4r", ".amb"];

// 处理 accept 属性，自动添加音频文件扩展名 如：accept="audio/*,.m4r,.amb"
const processAccept = (accept?: string): string => {
  if (!accept) return "";

  // 如果 accept 包含 audio/*，自动添加拓展的音频文件格式
  if (accept.includes("audio/*")) {
    const audioExtensions = AUDIO_EXTENSIONS.join(",");
    return `${accept},${audioExtensions}`;
  }

  return accept;
};

// 文件上传组件
export type FileUploadProps = HTMLAttributes<HTMLDivElement> &
  Pick<UploadyProps, "accept" | "fileFilter" | "multiple"> & {
    defaultFiles?: (UploadFile | string)[];
    onUploadDone?: (files: UploadFile[]) => void;
    onDelete?: (file: UploadFile) => void;
    maxFiles?: number;
    action?: string;
    mode?: UploadMode;
    listType?: ListType;
    autoUpload?: boolean;
    debug?: boolean;
    uploadInputClassName?: string;
    uploadItemClassName?: string;
    uploadItemPreviewClassName?: string;
    fileThumbnailClassName?: string;
    filePreviewClassName?: string;
    customButton?: React.ReactNode;
    dir?: string;
    directory?: true; // make the type either true or undefined. uploady enable directory even if the value is false
    hashFile?: boolean;
    downloadFile?: boolean; // Whether to download URL files to get detailed info (size, hash), default false
    errorInfo?: { name: string; message: string } | null;
    onClearError?: () => void;
    plugins?: Plugin[]; // Action plugins for extending upload functionality
    iconClassName?: string;
    overlayClassName?: string;
    disabled?: boolean;
    enableCache?: boolean; // 是否启用 localStorage 缓存，默认 false
  };

function FileUpload({
  className,
  action = "/api/tus-upload",
  mode = "button",
  autoUpload = true,
  debug = false,
  multiple = false,
  listType = "file",
  defaultFiles = [],
  maxFiles = 1,
  onUploadDone,
  onDelete,
  accept,
  fileFilter,
  dir,
  directory, // Default to false for backward compatibility
  uploadInputClassName = "",
  uploadItemClassName = "",
  uploadItemPreviewClassName = "",
  fileThumbnailClassName,
  filePreviewClassName,
  customButton,
  hashFile,
  downloadFile,
  errorInfo,
  onClearError,
  plugins = [],
  iconClassName = "",
  overlayClassName = "",
  disabled = false,
  enableCache = false, // 默认不启用缓存
  ...props
}: FileUploadProps) {
  const [uploads, setUploads] = useState<UploadsState>({});
  // 用于判断defaultFiles是否发生变化
  const [defaultFilesKey, setDefaultFilesKey] = useState<string>("");

  // 处理 accept 属性
  const processedAccept = useMemo(() => processAccept(accept), [accept]);

  useEffect(() => {
    const initial: UploadsState = {};

    for (const file of defaultFiles) {
      if (typeof file === "string") {
        const name = file.split("/").pop() || "未知文件";
        const id = getFileNameUUID();
        initial[id] = {
          name,
          url: file,
          progress: [100],
          success: true,
          state: FILE_STATES.FINISHED,
          mimeType: "",
          extension: file.split(".").pop() || "",
          size: 0,
          nameWithoutExtension: name.split(".").slice(0, -1).join("."),
        };
      } else {
        const name = file.name || file.url.split("/").pop() || "未知文件";
        const id = getFileNameUUID();
        initial[id] = {
          name,
          url: file.url,
          progress: [100],
          success: true,
          state: FILE_STATES.FINISHED,
          mimeType: file.mimeType,
          extension: file.extension || (name.split(".")[1] ?? ""),
          size: file.size,
          nameWithoutExtension:
            file.nameWithoutExtension || name.split(".").slice(0, -1).join("."),
        };
      }
    }

    // 检查defaultFiles是否发生变化
    const newKey = JSON.stringify(defaultFiles);
    // 如果发生变化，则更新defaultFilesKey和uploads
    if (newKey !== defaultFilesKey) {
      setDefaultFilesKey(newKey);
      setUploads(initial);
    }
  }, [defaultFiles, defaultFilesKey]);

  // 处理上传完成回调
  const handleUploadDone = useMemo(
    () => (files: UploadFile[]) => {
      // 触发主组件回调
      onUploadDone?.(files);

      // 触发插件回调
      plugins.forEach((plugin) => {
        if (plugin.onUploadDone) {
          try {
            plugin.onUploadDone(files);
          } catch (error) {
            console.error(`Plugin ${plugin.name} onUploadDone failed:`, error);
          }
        }
      });
    },
    [onUploadDone, plugins],
  );

  // 创建插件上下文
  const pluginContext = useMemo(
    () => ({
      appendFiles: async (files: (string | UploadFile)[]) => {
        const uploadFiles = await Promise.all(
          files.map(async (file) => {
            // 如果是 url 则转换成 UploadFile
            const uploadFile =
              typeof file === "string"
                ? await UrlFileInfoResolver.resolveFromUrl(file)
                : file;

            const name =
              uploadFile.name || uploadFile.url.split("/").pop() || "未知文件";
            const id = getFileNameUUID();

            return {
              id,
              name,
              url: uploadFile.url,
              progress: [100],
              success: true,
              state: FILE_STATES.FINISHED,
              mimeType: uploadFile.mimeType || "",
              extension: uploadFile.extension || name.split(".").pop() || "",
              size: uploadFile.size || 0,
              nameWithoutExtension:
                uploadFile.nameWithoutExtension ||
                name.split(".").slice(0, -1).join("."),
              hash: uploadFile.hash,
            };
          }),
        );

        setUploads((prev) => {
          const currentEntries = Object.entries(prev);
          const totalFiles = currentEntries.length + uploadFiles.length;

          // 如果超出 maxFiles 限制，只保留需要的数量
          const remainingEntries =
            totalFiles > maxFiles
              ? currentEntries.slice(totalFiles - maxFiles)
              : currentEntries;

          const newUploads = Object.fromEntries(remainingEntries);

          // 添加新文件
          uploadFiles.forEach((file) => {
            newUploads[file.id] = file;
          });

          return newUploads;
        });

        // 触发 onUploadDone 回调
        if (uploadFiles.length > 0) {
          const successFiles = uploadFiles
            .filter((file) => file.success && file.url)
            .map((file) => ({
              url: file.url!,
              name: file.name,
              mimeType: file.mimeType,
              extension: file.extension,
              size: file.size,
              nameWithoutExtension: file.nameWithoutExtension,
              hash: file.hash,
            }));

          if (successFiles.length > 0) {
            handleUploadDone(successFiles);
          }
        }
      },
      currentFiles: Object.values(uploads).map((upload) => ({
        name: upload.name,
        nameWithoutExtension: upload.nameWithoutExtension,
        url: upload.url || "",
        mimeType: upload.mimeType,
        extension: upload.extension,
        size: upload.size,
        hash: upload.hash,
      })),
    }),
    [handleUploadDone, maxFiles, uploads],
  );

  // 生成插件 actions
  const pluginActions = useMemo(() => {
    if (!plugins.length) return [];

    return plugins.flatMap((plugin) => {
      try {
        return plugin.actions
          .filter(
            (action) => !action.shouldShow || action.shouldShow(pluginContext),
          )
          .sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999))
          .map((action) => ({
            label: action.label,
            icon: action.icon,
            onClick: () => {
              try {
                action.execute(pluginContext);
              } catch (error) {
                console.error(
                  `Plugin action ${action.name} execution failed:`,
                  error,
                );
              }
            },
          }));
      } catch (error) {
        console.error(
          `Plugin ${plugin.name} failed to process actions:`,
          error,
        );
        return [];
      }
    });
  }, [plugins, pluginContext]);

  // 是否隐藏上传按钮
  const hideUpload = Object.keys(uploads).length >= maxFiles || disabled;

  return (
    <FileUploadProvider>
      <div
        className={cn("", className, {
          "flex flex-wrap items-center justify-start":
            mode === "media" && listType === "media",
        })}
        {...props}
      >
        <Uploady
          accept={processedAccept}
          autoUpload={autoUpload}
          debug={debug}
          destination={{ url: action }}
          fileFilter={fileFilter}
          multiple={multiple}
          params={{
            dir,
            hashFile,
            downloadFile,
            enableCache,
          }}
          send={send}
          sendWithFormData
          // 这里应该是uploady的bug，传入参数为false的时候并不会改变它的行为，必须是用undefined或者非undefined的来判断
          webkitdirectory={directory}
        >
          {!hideUpload && (
            <UploadInput
              className={uploadInputClassName}
              directory={directory}
              mode={mode}
              uploadMediaCustomActions={pluginActions}
              errorInfo={errorInfo}
              customButton={customButton}
              onClearError={onClearError}
              iconClassName={iconClassName}
            />
          )}
          { hideUpload && Object.keys(uploads).length === 0 && (
            <div className="text-sm text-muted-foreground">暂无文件</div>
          )}
          <UploadProgress
            listType={listType}
            onDelete={onDelete}
            onUploadDone={handleUploadDone}
            setUploads={setUploads}
            uploadItemClassName={uploadItemClassName}
            uploadItemPreviewClassName={uploadItemPreviewClassName}
            uploadMediaCustomActions={pluginActions}
            fileThumbnailClassName={fileThumbnailClassName}
            filePreviewClassName={filePreviewClassName}
            uploads={uploads}
            downloadFile={downloadFile}
            iconClassName={iconClassName}
            overlayClassName={overlayClassName}
            disabled={disabled}
          />
        </Uploady>
      </div>
    </FileUploadProvider>
  );
}

FileUpload.displayName = "FileUpload";

export default FileUpload;

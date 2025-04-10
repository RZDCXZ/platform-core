"use client";

import type { HTMLAttributes } from "react";
import React, { forwardRef, useEffect, useState } from "react";

import type { UploadyProps } from "@rpldy/uploady";
import { FILE_STATES, Uploady } from "@rpldy/uploady";
import { nanoid } from "nanoid";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import type {
  ListType,
  UploadFile,
  UploadMediaCustomAction,
  UploadMode,
  UploadsState,
} from "./types";
import { UploadInput } from "./upload-input";
import { UploadProgress } from "./upload-progress";
import { FileUploadProvider } from "./use-file-upload";

// 文件上传组件
export type FileUploadProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps &
  Pick<UploadyProps, "accept" | "fileFilter" | "multiple"> & {
    defaultFiles?: (UploadFile | string)[];
    onUploadDone?: (files: UploadFile[]) => void;
    maxFiles?: number;
    action?: string;
    mode?: UploadMode;
    listType?: ListType;
    autoUpload?: boolean;
    debug?: boolean;
    uploadInputClassName?: string;
    uploadItemClassName?: string;
    dir?: string;
    directory?: true; // make the type either true or undefined. uploady enable directory even if the value is false
    uploadMediaCustomActions?: UploadMediaCustomAction[];
  };

const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      className,
      action = "/api/upload",
      mode = "button",
      autoUpload = true,
      debug = false,
      multiple = false,
      listType = "file",
      defaultFiles = [],
      maxFiles = 1,
      onUploadDone,
      accept,
      fileFilter,
      dir,
      directory, // Default to false for backward compatibility
      uploadInputClassName = "",
      uploadItemClassName = "",
      uploadMediaCustomActions,
      ...props
    },
    ref,
  ) => {
    const [uploads, setUploads] = useState<UploadsState>(() => {
      const initial: UploadsState = {};

      for (const file of defaultFiles) {
        const id = nanoid();
        // 判断文件是 URL 还是文件对象
        if (typeof file === "string") {
          // 如果是 URL 字符串
          const name = file.split("/").pop() || "未知文件";

          initial[id] = {
            name,
            url: file,
            progress: [100],
            success: true,
            state: FILE_STATES.FINISHED,
            mimeType: "", // 根据实际情况修改，URL 无法推断 mimeType
            extension: file.split(".").pop() || "",
            size: 0, // URL 没有实际大小，或者根据需要修改
            nameWithoutExtension: name.split(".").slice(0, -1).join("."),
          };
        } else {
          // 如果是文件对象
          const name = file.name || file.url.split("/").pop() || "未知文件";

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
              file.nameWithoutExtension ||
              name.split(".").slice(0, -1).join("."),
          };
        }
      }

      return initial;
    });

    // 是否隐藏上传按钮
    const hideUpload = Object.keys(uploads).length >= maxFiles;

    useEffect(() => {
      const values = Object.values(uploads);

      if (onUploadDone) {
        const hasUploading = values.some(
          (item) => item.state !== FILE_STATES.FINISHED,
        );
        if (!hasUploading) {
          const successFiles: UploadFile[] = values
            .filter((item) => item.success && item.url)
            .map((item) => ({
              // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- item.url 经过处理一定有值
              url: item.url!,
              name: item.name,
              mimeType: item.mimeType,
              extension: item.extension,
              size: item.size,
              nameWithoutExtension: item.nameWithoutExtension,
            }));
          onUploadDone(successFiles);
        }
      }
    }, [uploads, onUploadDone]);

    return (
      <FileUploadProvider>
        <div
          className={cn("", className, {
            "ui-flex ui-justify-start ui-items-center ui-flex-wrap ui-gap-5":
              mode === "media" && listType === "media",
          })}
          ref={ref}
          {...props}
        >
          <Uploady
            accept={accept}
            autoUpload={autoUpload}
            debug={debug}
            destination={{ url: action }}
            fileFilter={fileFilter}
            multiple={multiple}
            params={{ dir }}
            sendWithFormData
            // 这里应该是uploady的bug，传入参数为false的时候并不会改变它的行为，必须是用undefined或者非undefined的来判断
            webkitdirectory={directory}
          >
            {!hideUpload && (
              <UploadInput
                className={uploadInputClassName}
                directory={directory}
                mode={mode}
                uploadMediaCustomActions={uploadMediaCustomActions}
              />
            )}
            <UploadProgress
              listType={listType}
              setUploads={setUploads}
              uploadItemClassName={uploadItemClassName}
              uploadMediaCustomActions={uploadMediaCustomActions}
              uploads={uploads}
            />
          </Uploady>
        </div>
      </FileUploadProvider>
    );
  },
);

FileUpload.displayName = "FileUpload";

export default FileUpload;

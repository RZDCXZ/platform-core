"use client";

import { FILE_STATES, Uploady, type UploadyProps } from "@rpldy/uploady";
import { forwardRef, useEffect, useState } from "react";

import { UploadInput } from "./upload-input";
import { UploadProgress } from "./upload-progress";
import { FileUploadProvider } from "./use-file-upload";
import { cn } from "../../helpers";

import type {
  ListType,
  UploadFile,
  UploadMediaCustomAction,
  UploadMode,
  UploadsState,
} from "./types";
import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

// 文件上传组件
export type FileUploadProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps &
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
    dir?: string;
    directory?: true; // make the type either true or undefined. uploady enable directory even if the value is false
    uploadMediaCustomActions?: UploadMediaCustomAction[];
    hashFile?: boolean;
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
      onDelete,
      accept,
      fileFilter,
      dir,
      directory, // Default to false for backward compatibility
      uploadInputClassName = "",
      uploadItemClassName = "",
      uploadMediaCustomActions,
      hashFile,
      ...props
    },
    ref,
  ) => {
    const [uploads, setUploads] = useState<UploadsState>({});
    // 用于判断defaultFiles是否发生变化
    const [defaultFilesKey, setDefaultFilesKey] = useState<string>("");

    useEffect(() => {
      const initial: UploadsState = {};

      for (const file of defaultFiles) {
        if (typeof file === "string") {
          const name = file.split("/").pop() || "未知文件";
          const id = file;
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
          const id = file.name || file.url;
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

      // 检查defaultFiles是否发生变化
      const newKey = JSON.stringify(defaultFiles);
      // 如果发生变化，则更新defaultFilesKey和uploads
      if (newKey !== defaultFilesKey) {
        setDefaultFilesKey(newKey);
        setUploads(initial);
      }
    }, [defaultFiles, defaultFilesKey]);

    // 是否隐藏上传按钮
    const hideUpload = Object.keys(uploads).length >= maxFiles;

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
            params={{
              dir,
              hashFile,
            }}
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
              onDelete={onDelete}
              onUploadDone={onUploadDone}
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

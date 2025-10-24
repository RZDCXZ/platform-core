import { asUploadButton } from "@rpldy/upload-button";
import React, { Fragment } from "react";

import type {
  UploadMediaCustomAction,
  UploadMode,
} from "@/components/file-upload/types";

import { SimpleUploadButton } from "./upload-button";
import { UploadDropZone } from "./upload-drag-zone";
import { UploadMedia } from "./upload-media";

import type { UploadButtonProps } from "@rpldy/upload-button";

interface UploadInputProps {
  directory?: boolean;
  mode?: UploadMode;
  className?: string;
  uploadMediaCustomActions?: UploadMediaCustomAction[];
  errorInfo?: { name: string; message: string } | null;
  onClearError?: () => void;
  iconClassName?: string;
  customButton?: React.ReactNode;
}
// 创建包装自定义按钮的组件
const CustomUploadButton = asUploadButton((props: UploadButtonProps) => {
  // 将上传相关的props传递给子组件
  const { children, onClick, ...uploadProps } = props;
  return (
    <Fragment>
      {React.cloneElement(children as React.ReactElement, {
        ...uploadProps,
        onClick: onClick,
        ...props
      })}
    </Fragment>
  );
});

export function UploadInput({
  directory = false,
  mode = "button",
  className = "",
  uploadMediaCustomActions,
  errorInfo,
  onClearError,
  iconClassName,
  customButton,
}: UploadInputProps) {
  return (
    <div>
      {mode === "button" && (
        customButton ? (
          <CustomUploadButton>
            {customButton}
          </CustomUploadButton>

        ) : (
          <SimpleUploadButton
            className={className}
            text={`上传文件${directory ? "夹" : ""}`}
          />
        )
      )}
      {mode === "drag" && (
        <UploadDropZone
          className={className}
          errorInfo={errorInfo}
          onClearError={onClearError}
        />
      )}
      {mode === "media" && (
        <UploadMedia
          className={className}
          customActions={uploadMediaCustomActions}
          iconClassName={iconClassName}
        />
      )}
    </div>
  );
}

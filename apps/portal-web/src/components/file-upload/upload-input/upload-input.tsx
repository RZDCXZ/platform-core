import type {
  UploadMediaCustomAction,
  UploadMode,
} from "@/components/file-upload/types";

import { SimpleUploadButton } from "./upload-button";
import { UploadDropZone } from "./upload-drag-zone";
import { UploadMedia } from "./upload-media";

interface UploadInputProps {
  directory?: boolean;
  mode?: UploadMode;
  className?: string;
  uploadMediaCustomActions?: UploadMediaCustomAction[];
  errorInfo?: { name: string; message: string } | null;
  onClearError?: () => void;
  iconClassName?: string;
}

export function UploadInput({
  directory = false,
  mode = "button",
  className = "",
  uploadMediaCustomActions,
  errorInfo,
  onClearError,
  iconClassName,
}: UploadInputProps) {
  return (
    <div>
      {mode === "button" && (
        <SimpleUploadButton
          className={className}
          text={`上传文件${directory ? "夹" : ""}`}
        />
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

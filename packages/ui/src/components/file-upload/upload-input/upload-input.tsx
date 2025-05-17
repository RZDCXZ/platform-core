import { SimpleUploadButton } from "./upload-button";
import { UploadDropZone } from "./upload-drag-zone";
import { UploadMedia } from "./upload-media";

import type { UploadMediaCustomAction, UploadMode } from "../types";

interface UploadInputProps {
  directory?: boolean;
  mode?: UploadMode;
  className?: string;
  uploadMediaCustomActions?: UploadMediaCustomAction[];
}

export function UploadInput({
  directory = false,
  mode = "button",
  className = "",
  uploadMediaCustomActions,
}: UploadInputProps) {
  return (
    <div>
      {mode === "button" && (
        <SimpleUploadButton
          className={className}
          text={`上传文件${directory ? "夹" : ""}`}
        />
      )}
      {mode === "drag" && <UploadDropZone className={className} />}
      {mode === "media" && (
        <UploadMedia
          className={className}
          customActions={uploadMediaCustomActions}
        />
      )}
    </div>
  );
}

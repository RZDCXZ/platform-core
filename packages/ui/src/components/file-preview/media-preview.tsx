import Plyr from "plyr-react";

import {
  getFileTypeFromFile,
  getThumbnailUrl,
  getMimeType,
} from "./helpers.ts";
import { FileTypes } from "./types.ts";

import "./media-preview.css";

export function MediaPreview({ file }: { file: string | Blob }) {
  const fileType = getFileTypeFromFile(file);

  return (
    <div className="ui-w-full ui-h-full">
      <Plyr
        source={{
          type: fileType === FileTypes.VIDEO ? "video" : "audio",
          sources: [
            {
              src: typeof file === "string" ? file : getThumbnailUrl(file),
              type: getMimeType(file),
            },
          ],
        }}
      />
    </div>
  );
}

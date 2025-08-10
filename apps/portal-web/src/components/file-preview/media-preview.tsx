import Plyr, { type PlyrOptions } from "plyr-react";

import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { FileTypes } from "./types.ts";

import "./media-preview.css";

interface MediaPreviewProps {
  file: string | Blob;
  options?: PlyrOptions;
}

export function MediaPreview({ file, options }: MediaPreviewProps) {
  const fileType = getFileTypeFromFile(file);
  return (
    <div className="flex w-full items-center justify-center">
      <div className="w-full max-w-4xl">
        <Plyr
          source={{
            type: fileType === FileTypes.VIDEO ? "video" : "audio",
            sources: [
              {
                src: typeof file === "string" ? file : getThumbnailUrl(file),
              },
            ],
          }}
          options={options}
        />
      </div>
    </div>
  );
}

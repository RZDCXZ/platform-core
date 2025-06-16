import Plyr from "plyr-react";

import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { FileTypes } from "./types.ts";

import "./media-preview.css";

export function MediaPreview({ file }: { file: string | Blob }) {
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
        />
      </div>
    </div>
  );
}

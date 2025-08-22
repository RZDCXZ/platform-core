"use client";

import Plyr, { type PlyrOptions } from "plyr-react";
import { CSSProperties, useEffect, useRef, useState } from "react";

import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { FileTypes } from "./types.ts";

import "./media-preview.css";

interface MediaPreviewProps {
  file: string | Blob;
  options?: PlyrOptions;
}

export function MediaPreview({ file, options }: MediaPreviewProps) {
  const fileType = getFileTypeFromFile(file);
  const ref = useRef<HTMLDivElement>(null);
  const [volumeBarWidth, setVolumeBarWidth] = useState<number>(0);

  useEffect(() => {
    if (ref.current) {
      const containerWidth = ref.current.getBoundingClientRect().width;
      setVolumeBarWidth(Math.round(containerWidth / 6));
    }
  }, []);

  return (
    <div className="flex w-full items-center justify-center">
      <div
        className="w-full max-w-4xl"
        ref={ref}
        style={
          {
            ...(volumeBarWidth
              ? { "--plyr-volume-max-width": `${volumeBarWidth}px` }
              : {}),
          } as CSSProperties
        }
      >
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

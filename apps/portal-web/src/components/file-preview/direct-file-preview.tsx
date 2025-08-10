import Image from "next/image";
import { type PlyrOptions } from "plyr-react";

import {
  getFileTypeFromFile,
  getThumbnailUrl,
} from "@/components/file-preview/helpers";
import { MediaPreview } from "@/components/file-preview/media-preview";
import { PdfPreview } from "@/components/file-preview/pdf-preview";
import { RivePreview } from "@/components/file-preview/rive-preview";
import { FileTypes } from "@/components/file-preview/types";
import { cn } from "@/lib/utils";

// 直接文件预览组件
export interface DirectFilePreviewProps {
  file: string;
  objectFit?: "cover" | "contain";
  mediaOptions?: PlyrOptions;
  imageClassName?: string;
  videoClassName?: string;
  audioClassName?: string;
  pdfClassName?: string;
  riveClassName?: string;
}

function DirectFilePreview({
  file,
  objectFit = "contain",
  mediaOptions,
  imageClassName,
  videoClassName,
  audioClassName,
  pdfClassName,
  riveClassName,
}: DirectFilePreviewProps) {
  const fileType = getFileTypeFromFile(file);

  switch (fileType) {
    case FileTypes.IMAGE:
      return (
        <div
          className={cn(
            "relative flex h-full w-full items-center justify-center",
            imageClassName,
          )}
        >
          <Image
            alt="file preview"
            fill
            sizes="100%"
            src={getThumbnailUrl(file)}
            style={{ objectFit }}
          />
        </div>
      );
    case FileTypes.VIDEO:
      return (
        <div className={cn("h-full w-full", videoClassName)}>
          <MediaPreview file={file} options={mediaOptions} />
        </div>
      );
    case FileTypes.AUDIO:
      return (
        <div className={cn("h-full w-full", audioClassName)}>
          <MediaPreview file={file} options={mediaOptions} />
        </div>
      );
    case FileTypes.PDF:
      return (
        <div className={cn("h-full w-full", pdfClassName)}>
          <PdfPreview file={file} />
        </div>
      );
    case FileTypes.RIVE:
      return (
        <div className={cn("h-full w-full", riveClassName)}>
          <RivePreview file={file} />
        </div>
      );
    default:
      return (
        <span className="text-muted-foreground text-sm">不支持的文件类型</span>
      );
  }
}

export default DirectFilePreview;

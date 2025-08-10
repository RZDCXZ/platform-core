import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import {
  AudioLinesIcon,
  File,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
} from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils.ts";

import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { PDFThumbnail } from "./pdf-thumbnail.tsx";
import { FileTypes } from "./types.ts";
import { VideoThumbnail } from "./video-thumbnail.tsx";

import type { HTMLAttributes } from "react";

// 文件图标组件
function FileIcon({ type }: { type: FileTypes }) {

  switch (type) {
    case FileTypes.IMAGE:
      return <ImageIcon className="size-1/2" />;
    case FileTypes.VIDEO:
      return <VideoIcon className="size-1/2" />;
    case FileTypes.PDF:
      return <FileTextIcon className="size-1/2" />;
    case FileTypes.AUDIO:
      return <AudioLinesIcon className="size-1/2" />;
    default:
      return <File className="size-1/2" />;
  }
}

// Rive 缩略图组件
function RiveThumbnail({ src, objectFit }: { src: string; objectFit?: "cover" | "contain" }) {
  const { RiveComponent } = useRive({
    src,
    autoplay: true,
    layout: new Layout({
      fit: objectFit === "cover" ? Fit.Cover : Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  return <RiveComponent className="size-full" />;
}

// 根据文件类型返回对应的图标或缩略图
const getFileTypeIcon = (
  file: string | Blob,
  fileType?: FileTypes,
  fileThumbnailClassName?: string,
  objectFit?: "cover" | "contain",
) => {
  const resolvedFileType = fileType || getFileTypeFromFile(file);
  if (resolvedFileType === FileTypes.IMAGE) {
    return (
      <Image
        alt="file-thumbnail"
        fill
        className={cn("h-full w-full", fileThumbnailClassName)}
        objectFit={objectFit || "cover"}
        src={getThumbnailUrl(file)}
      />
    );
  } else if (resolvedFileType === FileTypes.VIDEO) {
    return <VideoThumbnail file={file} />;
  }
  if (resolvedFileType === FileTypes.PDF) {
    return <PDFThumbnail src={getThumbnailUrl(file)} />;
  }
  if (resolvedFileType === FileTypes.RIVE) {
    return <RiveThumbnail src={getThumbnailUrl(file)} objectFit={objectFit || "cover"} />;
  }
  return <FileIcon type={resolvedFileType} />;
};

export type FileThumbnailProps = HTMLAttributes<HTMLDivElement> & {
  file: string | Blob;
  fileType?: FileTypes; // 可选的文件类型字段
  fileThumbnailClassName?: string;
  objectFit?: "cover" | "contain"; // 图片适应模式
};

function FileThumbnail({
  className,
  file,
  fileType,
  fileThumbnailClassName,
  objectFit,
  ...props
}: FileThumbnailProps) {
  const classes = cn("w-14 h-14 flex items-center justify-center ", className);

  return (
    <div {...props} className={classes}>
      {getFileTypeIcon(file, fileType, fileThumbnailClassName, objectFit)}
    </div>
  );
}

export default FileThumbnail;

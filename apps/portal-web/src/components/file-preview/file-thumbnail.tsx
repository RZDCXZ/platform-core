// eslint-disable-next-line import/no-named-as-default -- Rive is a default export
import Rive from "@rive-app/react-canvas";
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
  // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- 其他的都使用默认 icon
  switch (type) {
    case FileTypes.IMAGE:
      return <ImageIcon className="size-full bg-gray-200" />;
    case FileTypes.VIDEO:
      return <VideoIcon className="size-full bg-gray-300" />;
    case FileTypes.PDF:
      return <FileTextIcon className="size-full bg-gray-400" />;
    case FileTypes.AUDIO:
      return <AudioLinesIcon className="size-full bg-gray-400" />;
    default:
      return <File className="size-full bg-gray-400" />;
  }
}

// 根据文件类型返回对应的图标或缩略图
const getFileTypeIcon = (
  file: string | Blob,
  fileType?: FileTypes,
  fileThumbnailClassName?: string,
) => {
  const resolvedFileType = fileType || getFileTypeFromFile(file);
  if (resolvedFileType === FileTypes.IMAGE) {
    return (
      <Image
        alt="file-thumbnail"
        fill
        className={cn("h-full w-full", fileThumbnailClassName)}
        objectFit="cover"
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
    return <Rive className="size-full" src={getThumbnailUrl(file)} />;
  }
  return <FileIcon type={resolvedFileType} />;
};

export type FileThumbnailProps = HTMLAttributes<HTMLDivElement> & {
  file: string | Blob;
  fileType?: FileTypes; // 可选的文件类型字段
  fileThumbnailClassName?: string;
};

function FileThumbnail({
  className,
  file,
  fileType,
  fileThumbnailClassName,
  ...props
}: FileThumbnailProps) {
  const classes = cn("w-14 h-14 flex items-center justify-center ", className);

  return (
    <div {...props} className={classes}>
      {getFileTypeIcon(file, fileType, fileThumbnailClassName)}
    </div>
  );
}

export default FileThumbnail;

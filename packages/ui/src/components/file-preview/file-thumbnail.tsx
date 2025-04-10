import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import {
  AudioLinesIcon,
  File,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
} from "lucide-react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { PDFThumbnail } from "./pdf-thumbnail.tsx";
import { FileTypes } from "./types.ts";
import { VideoThumbnail } from "./video-thumbnail.tsx";



// 文件图标组件
function FileIcon({ type }: { type: FileTypes }): ReactElement {
  switch (type) {
    case FileTypes.IMAGE:
      return <ImageIcon className="ui-w-full ui-h-full bg-gray-200" />;
    case FileTypes.VIDEO:
      return <VideoIcon className="ui-w-full ui-h-full bg-gray-300" />;
    case FileTypes.PDF:
      return <FileTextIcon className="ui-w-full ui-h-full bg-gray-400" />;
    case FileTypes.AUDIO:
      return <AudioLinesIcon className="ui-w-full ui-h-full bg-gray-400" />;
    default:
      return <File className="ui-w-full ui-h-full bg-gray-400" />;
  }
}


// 根据文件类型返回对应的图标或缩略图
const getFileTypeIcon = (
  file: string | Blob,
  fileType?: FileTypes
): ReactElement => {
  const resolvedFileType = fileType || getFileTypeFromFile(file);
  if (resolvedFileType === FileTypes.IMAGE) {
    return <img alt="file-thumbnail" className="ui-w-full ui-h-full ui-object-contain" src={getThumbnailUrl(file)} />;
  } else if (resolvedFileType === FileTypes.VIDEO) {
    return <VideoThumbnail file={file} />;
  }
  if (resolvedFileType === FileTypes.PDF) {
    return <PDFThumbnail src={getThumbnailUrl(file)} />;
  }
  return <FileIcon type={resolvedFileType} />;
};

export type FileThumbnailProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    file: string | Blob;
    fileType?: FileTypes; // 可选的文件类型字段
  };

const FileThumbnail = forwardRef<HTMLDivElement, FileThumbnailProps>(
  (
    { className, file, fileType, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-w-14 ui-h-14 ui-flex ui-items-center ui-justify-center ", className);

    return (
      <div {...props} className={classes} ref={ref}>
        {getFileTypeIcon(file, fileType)}
      </div>
    );
  },
);

FileThumbnail.displayName = "FileThumbnail";

export default FileThumbnail;

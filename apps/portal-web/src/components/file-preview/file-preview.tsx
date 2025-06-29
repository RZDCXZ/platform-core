"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Eye, LinkIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import TextTruncate from "@/components/text-truncate/text-truncate";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils.ts";

import FileThumbnail from "./file-thumbnail"; // 之前的 FileThumbnail 组件
import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { MediaPreview } from "./media-preview";
import { PdfPreview } from "./pdf-preview";
import { RivePreview } from "./rive-preview";
import { FileTypes } from "./types.ts";

import type { HTMLAttributes } from "react";
// eslint-disable-next-line import/order -- disable rule for next line
import type { FileThumbnailProps } from "./file-thumbnail";

// 获取文件类型的预览组件
const getFilePreview = (
  file: string | Blob,
  fileType?: FileTypes,
  filePreviewClassName?: string,
) => {
  const normalizedFileType = fileType || getFileTypeFromFile(file);
  // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- 仅支持部分类型文件的预览
  switch (normalizedFileType) {
    case FileTypes.IMAGE:
      return (
        <div className="relative flex w-full items-center justify-center">
          <Image
            alt="file preview"
            width={0}
            height={0}
            sizes="90vw"
            src={getThumbnailUrl(file)}
            className={cn(
              "h-auto max-h-[80vh] w-auto max-w-full object-contain",
              filePreviewClassName,
            )}
          />
        </div>
      );
    case FileTypes.VIDEO:
    case FileTypes.AUDIO:
      return <MediaPreview file={file} />;
    case FileTypes.PDF:
      return <PdfPreview file={file} />;
    case FileTypes.RIVE:
      return <RivePreview file={file} />;
    default:
      return <div>不支持的文件类型</div>;
  }
};

// 文件预览组件
export type FilePreviewProps = HTMLAttributes<HTMLDivElement> &
  FileThumbnailProps & {
    thumbnailClassName?: string;
    controllPreview?: boolean; // 是否控制预览
    showPreview?: boolean; // 是否显示预览
    onClosePreview?: () => void; // 关闭预览的回调函数
    fileThumbnailClassName?: string;
    filePreviewClassName?: string;
  };

function FilePreview({
  file,
  fileType,
  className,
  thumbnailClassName,
  controllPreview = false,
  showPreview = false,
  onClosePreview,
  fileThumbnailClassName,
  filePreviewClassName,
  ...props
}: FilePreviewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const toaster = useToast();

  const handleClickThumbnail = () => {
    setIsModalOpen(true);
  };
  const handleCloseModal = (open: boolean) => {
    if (!open) {
      onClosePreview?.();
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    if (controllPreview) {
      if (showPreview) {
        handleClickThumbnail();
      }
    }
  }, [controllPreview, showPreview]);

  return (
    <div
      className={cn(
        "bg-muted/20 group relative h-14 w-14 overflow-hidden rounded-xl",
        className,
      )}
      {...props}
    >
      {/* 缩略图 */}
      <FileThumbnail
        className={cn("h-full w-full", thumbnailClassName)}
        file={file}
        fileType={fileType}
        fileThumbnailClassName={fileThumbnailClassName}
      />

      {/* 遮罩操作栏（hover 显示） */}
      {controllPreview ? null : (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-full items-center justify-center gap-2 text-sm text-white">
            <Eye
              className="text-white! cursor-pointer"
              onClick={handleClickThumbnail}
              size={18}
            />
          </div>
        </div>
      )}

      {/* 弹窗显示文件预览 */}
      <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent
          className={cn("max-h-[90vh] max-w-[90vw]", {
            "overflow-visible":
              (fileType || getFileTypeFromFile(file)) === FileTypes.AUDIO,
            "min-h-[512px] min-w-[512px]": ![
              FileTypes.IMAGE,
              FileTypes.VIDEO,
              FileTypes.AUDIO,
            ].includes(fileType || getFileTypeFromFile(file)),
          })}
        >
          <DialogHeader>
            {typeof file === "string" ? (
              <DialogTitle className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <LinkIcon
                      className="size-4 cursor-pointer"
                      onClick={() => {
                        copyToClipboard(file);
                        toaster.success("复制成功");
                      }}
                    />
                  </TooltipTrigger>
                  <TooltipContent>复制链接</TooltipContent>
                </Tooltip>
                <TextTruncate
                  className="text-nowrap"
                  maxLength={35}
                  text={file}
                />
              </DialogTitle>
            ) : (
              <DialogTitle className="hidden" />
            )}
            <DialogDescription className="hidden" />
          </DialogHeader>
          {isModalOpen
            ? getFilePreview(file, fileType, filePreviewClassName)
            : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default FilePreview;

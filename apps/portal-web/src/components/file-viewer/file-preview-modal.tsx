/**
 * 文件预览模态框组件
 */

"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { LinkIcon } from "lucide-react";
import React from "react";

import TextTruncate from "@/components/text-truncate/text-truncate";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getFileNameFromUrl } from "@/components/uploader/utils";
import { useToast } from "@/hooks/use-toast";

import { PreviewRenderer } from "./preview/preview-renderer";

import type { FilePreviewModalProps } from "./types/preview";

/**
 * 模态框文件预览组件
 */
export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  open,
  title,
  name,
  type = "",
  fileUrl,
  onClose,
  ...previewProps
}) => {
  const toaster = useToast();

  const handleCopyUrl = () => {
    if (typeof fileUrl === "string") {
      copyToClipboard(fileUrl);
      toaster.success("复制成功");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-[90vw] min-h-[512px] min-w-[512px] flex flex-col">
        <DialogHeader>
          {typeof fileUrl === "string" ? (
            <DialogTitle className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <LinkIcon
                    className="size-4 cursor-pointer"
                    onClick={handleCopyUrl}
                  />
                </TooltipTrigger>
                <TooltipContent>复制链接</TooltipContent>
              </Tooltip>
              <TextTruncate
                className="text-nowrap"
                maxLength={35}
                text={title || name || getFileNameFromUrl(fileUrl)}
              />
            </DialogTitle>
          ) : (
            <DialogTitle>{title || name}</DialogTitle>
          )}
          <DialogDescription className="hidden" />
        </DialogHeader>
        <div className="flex-1 w-full flex items-center justify-center bg-transparent">
          <PreviewRenderer
            name={name}
            type={type}
            previewUrl={previewProps.previewUrl}
            fileUrl={fileUrl}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

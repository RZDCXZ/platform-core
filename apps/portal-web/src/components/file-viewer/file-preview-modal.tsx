/**
 * 文件预览模态框组件
 */

"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { copyToClipboard } from "@repo/ts-utils/copy";
import { LinkIcon, XIcon } from "lucide-react";
import React from "react";

import TextTruncate from "@/components/text-truncate/text-truncate";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { getFileNameFromUrl } from "@/lib/file";
import { cn } from "@/lib/utils";

import { FilePreviewContainer } from "./file-preview-container";

import type { FilePreviewModalProps } from "./types/preview";

/**
 * 模态框文件预览组件
 *
 * 接收与 FilePreviewContainer 相同的参数，在 Modal 中渲染预览内容
 */
export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  open,
  onClose,
  title,
  name,
  type,
  fileUrl,
  className,
  background,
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
      <DialogPortal>
        <DialogOverlay />
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <DialogPrimitive.Content
            data-slot="dialog-content"
            className={cn(
              // 保持与全局 DialogContent 一致的尺寸和间距，只移除 transform 布局
              "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 relative flex max-h-[90vh] w-full max-w-[90vw] flex-col gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
              className,
            )}
          >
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

            <FilePreviewContainer
              name={name}
              type={type}
              fileUrl={fileUrl}
              className="min-h-0 flex-1 overflow-auto"
              background={background}
            />

            <DialogPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground rounded-xs focus:outline-hidden absolute right-4 top-4 opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0">
              <XIcon />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </div>
      </DialogPortal>
    </Dialog>
  );
};

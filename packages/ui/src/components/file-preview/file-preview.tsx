"use client";

import type { HTMLAttributes } from "react";
import React, { forwardRef, useEffect, useRef, useState } from "react";

import { Eye, X } from "lucide-react";

import { cn } from "../../helpers";
import Button from "../button/button.tsx";
import ModalBody from "../modal/modal-body.tsx";
import Modal from "../modal/modal.tsx";
import type { IComponentBaseProps } from "../types.ts";

import type { FileThumbnailProps } from "./file-thumbnail";
import FileThumbnail from "./file-thumbnail"; // 之前的 FileThumbnail 组件
import { getFileTypeFromFile, getThumbnailUrl } from "./helpers.ts";
import { MediaPreview } from "./media-preview";
import { PdfPreview } from "./pdf-preview";
import { RivePreview } from "./rive-preview";
import { FileTypes } from "./types.ts";

// 获取文件类型的预览组件
const getFilePreview = (file: string | Blob, fileType?: FileTypes) => {
  const normalizedFileType = fileType || getFileTypeFromFile(file);

  switch (normalizedFileType) {
    case FileTypes.IMAGE:
      return (
        <div className="ui-w-full ui-h-full ui-flex ui-items-center ui-justify-center">
          <img
            alt="file preview"
            className="ui-object-scale-down"
            src={getThumbnailUrl(file)}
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
  IComponentBaseProps &
  FileThumbnailProps & {
    thumbnailClassName?: string;
    controllPreview?: boolean; // 是否控制预览
    showPreview?: boolean; // 是否显示预览
    onClosePreview?: () => void; // 关闭预览的回调函数
    thumbnailFit?: "contain" | "cover"; // 适应方式
  };

const FilePreview = forwardRef<HTMLDivElement, FilePreviewProps>(
  (
    {
      file,
      fileType,
      className,
      thumbnailClassName,
      controllPreview = false,
      showPreview = false,
      onClosePreview,
      thumbnailFit,
      ...props
    },
    ref,
  ) => {
    const modalRef = useRef<HTMLDialogElement>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleClickThumbnail = () => {
      setIsModalOpen(true);
      modalRef.current?.showModal(); // 点击缩略图时打开弹窗
    };
    const handleCloseModal = () => {
      onClosePreview?.();
      setIsModalOpen(false);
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
          "ui-relative ui-w-24 ui-h-24 ui-overflow-hidden ui-group ui-bg-muted/20",
          className,
        )}
        ref={ref}
        {...props}
      >
        {/* 缩略图 */}
        <FileThumbnail
          className={cn("ui-w-full ui-h-full", thumbnailClassName)}
          file={file}
          fileType={fileType}
          fit={thumbnailFit}
        />

        {/* 遮罩操作栏（hover 显示） */}
        {controllPreview ? null : (
          <div className="ui-absolute ui-inset-0 ui-bg-black/30 ui-opacity-0 ui-transition-opacity group-hover:ui-opacity-100 ui-flex ui-items-center ui-justify-center">
            <div className="ui-flex ui-gap-2 ui-items-center ui-justify-center ui-h-full ui-text-sm ui-text-white">
              <Eye
                className="!ui-text-white ui-cursor-pointer"
                onClick={handleClickThumbnail}
                size={18}
              />
            </div>
          </div>
        )}

        {/* 弹窗显示文件预览 */}
        <Modal
          backdrop
          className={cn("", {
            "ui-overflow-visible":
              (fileType || getFileTypeFromFile(file)) === FileTypes.AUDIO,
          })}
          onClose={handleCloseModal}
          ref={modalRef}
        >
          <form method="dialog">
            <Button
              aria-label="Close modal"
              className="ui-absolute ui-right-2 ui-top-2 ui-z-50"
              color="ghost"
              onClick={handleCloseModal}
              shape="circle"
              size="sm"
            >
              <X className="ui-h-4" />
            </Button>
          </form>
          <ModalBody>
            {isModalOpen ? getFilePreview(file, fileType) : null}
          </ModalBody>
        </Modal>
      </div>
    );
  },
);

FilePreview.displayName = "FilePreview";

export default FilePreview;

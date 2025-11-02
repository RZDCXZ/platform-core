"use client";

/**
 * 拖拽文件选择器
 * 使用 @rpldy/upload-drop-zone 实现拖拽选择文件
 */

import { UploadDropZone } from "@rpldy/upload-drop-zone";
import { useUploady } from "@rpldy/uploady";
import { Upload } from "lucide-react";
import React, { useEffect } from "react";

import { FileItemGrid } from "@/components/uploader/components/file-item/file-item-grid";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import { cn } from "@/lib/utils";

/**
 * 拖拽选择器属性
 */
export interface DragDropSelectorProps {
  /** 自定义样式类名 */
  className?: string;
  /** 子组件 */
  children?: React.ReactNode;
}

/**
 * 默认占位内容（原有的简单模式）
 */
const DefaultPlaceholder: React.FC = () => {
  const { showFileUpload } = useUploady();
  const { dragDropConfig, multiple } = useLayout();
  const { dropText, showClickButton, clickButtonText } = dragDropConfig;

  const handleClickUpload = () => {
    showFileUpload();
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <Upload size={24} className="text-foreground/60 mb-5" />
      <div className="text-muted-foreground text-sm">
        <span>{dropText || "拖拽文件到此处"}</span>
        {showClickButton && (
          <>
            <span>或</span>
            <button
              type="button"
              className="text-primary hover:text-primary/80 cursor-pointer px-1 underline underline-offset-1 transition-colors"
              onClick={handleClickUpload}
            >
              {clickButtonText}
            </button>
          </>
        )}
      </div>
      {multiple && (
        <div className="text-muted-foreground text-sm">
          支持选择文件夹或多个文件
        </div>
      )}
    </div>
  );
};

/**
 * 文件列表区域组件
 */
const FileListArea = () => {
  const { files } = useUpload();

  return (
    <div className="flex flex-wrap justify-center gap-4">
      {/* 文件列表 */}
      {files.map((file) => (
        <FileItemGrid key={file.id} fileId={file.id} />
      ))}
    </div>
  );
};

/**
 * 拖拽文件选择器
 */
export const DragDropSelector: React.FC<DragDropSelectorProps> = ({
  className,
  children,
}) => {
  const { files } = useUpload();
  const { dragDropConfig, showSelector } = useLayout();
  const {
    showDropText,
    dropText,
    placeholder,
    className: configClassName,
    showFileList,
  } = dragDropConfig;

  // 禁止浏览器默认处理拖拽文件的行为
  useEffect(() => {
    // 禁用整个页面的拖拽下载行为
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault(); // 防止浏览器默认处理
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault(); // 防止浏览器默认处理
    };

    // 监听 dragover 和 drop 事件
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("drop", handleDrop);

    // 清理监听
    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("drop", handleDrop);
    };
  }, []);

  if (!showSelector && !showFileList) {
    return null;
  }

  return (
    <UploadDropZone
      className={cn(
        "border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5 [&.rpldy-drop-zone-over]:border-primary [&.rpldy-drop-zone-over]:bg-primary/10 relative flex h-full items-center justify-center rounded-lg border-2 border-dashed p-4 transition-all duration-200",
        configClassName,
        className,
      )}
      onDragOverClassName="rpldy-drop-zone-over"
      htmlDirContentParams={{
        recursive: true,
        withFullPath: true,
      }}
      shouldHandleDrag={showSelector}
    >
      {/* 默认占位内容 */}
      {showSelector ? (
        <>{children || placeholder || <DefaultPlaceholder />}</>
      ) : null}

      {/* 文件列表区域 */}
      {showFileList && files.length > 0 && <FileListArea />}

      {/* 拖拽提示层 */}
      {showDropText && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 [.rpldy-drop-zone-over_&]:opacity-100">
          <div className="bg-primary/90 flex flex-col items-center gap-2 rounded-lg px-6 py-4 text-white shadow-lg">
            <Upload className="h-6 w-6" />
            <span className="text-sm font-medium">{dropText}</span>
          </div>
        </div>
      )}
    </UploadDropZone>
  );
};

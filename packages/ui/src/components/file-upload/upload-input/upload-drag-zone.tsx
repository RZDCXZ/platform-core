"use client";

import { UploadDropZone as BaseUploadDropZone } from "@rpldy/upload-drop-zone";
import { useUploady } from "@rpldy/uploady";
import { useEffect } from "react";

import { cn } from "../../../helpers";

export function UploadDropZone({ className }: { className?: string }) {
  const { showFileUpload } = useUploady();
  const handleClickUpload = () => {
    showFileUpload();
  };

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

  return (
    <BaseUploadDropZone
      className={cn(
        "ui-h-full ui-w-full ui-flex-col ui-justify-center ui-items-center ui-flex ui-border-2 ui-border-dashed ui-border-gray-300 ui-rounded-lg ui-p-6 hover:ui-border-blue-500 focus-within:ui-border-blue-500 ui-transition-all",
        className,
      )}
      htmlDirContentParams={{
        recursive: true,
        withFullPath: true,
      }}
    >
      <div className="ui-flex ui-items-center ui-justify-center">
        <div className="ui-text-lg ui-font-medium ui-text-gray-700">
          拖拽文件或文件夹到此处或
        </div>
        <div
          className="ui-cursor-pointer ui-px-2 ui-text-lg ui-text-primary ui-underline-offset-1"
          onClick={handleClickUpload}
        >
          浏览
        </div>
      </div>
    </BaseUploadDropZone>
  );
}

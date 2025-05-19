"use client";

import { UploadDropZone as BaseUploadDropZone } from "@rpldy/upload-drop-zone";
import { useUploady } from "@rpldy/uploady";
import { useEffect } from "react";

import { cn } from "@/lib/utils";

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
        "flex h-full w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 transition-all focus-within:border-blue-500 hover:border-blue-500",
        className,
      )}
      htmlDirContentParams={{
        recursive: true,
        withFullPath: true,
      }}
    >
      <div className="flex items-center justify-center">
        <div className="text-lg font-medium text-gray-700">
          拖拽文件或文件夹到此处或
        </div>
        <div
          className="text-primary cursor-pointer px-2 text-lg underline-offset-1"
          onClick={handleClickUpload}
        >
          浏览
        </div>
      </div>
    </BaseUploadDropZone>
  );
}

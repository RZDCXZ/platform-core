"use client";

/**
 * 文件项网格组件
 * 网格形式的文件展示组件，适用于拖拽区域等场景
 */

import { Trash2 } from "lucide-react";
import React from "react";

import { useUpload } from "@/components/uploader/hooks/use-upload";
import { FileUploadStatus } from "@/components/uploader/types";
import {
  getStatusIcon,
} from "@/components/uploader/utils";
import { getFileTypeIcon } from "@/lib/file";
import { cn } from "@/lib/utils";

/**
 * 文件项网格组件属性
 */
export interface FileItemGridProps {
  /** 文件 ID */
  fileId: string;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件项网格组件
 */
export const FileItemGrid: React.FC<FileItemGridProps> = ({
  fileId,
  className,
}) => {
  const { getFileInfo, removeFile } = useUpload();

  // 获取文件信息
  const fileInfo = getFileInfo(fileId);
  if (!fileInfo) return null;

  const { name, status, type, error } = fileInfo;

  return (
    <div
      className={cn(
        "relative rounded-lg px-4 py-3 transition-all duration-200",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-3">
        {/* 1. 文件类型图标 */}
        <div className="rounded-lg p-2">
          {getFileTypeIcon(type || name, "w-6 h-6")}
        </div>

        {/* 2. 文件名、状态图标、操作按钮 */}
        <div className="flex w-full items-center justify-center gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {getStatusIcon(status)}
            <span className="truncate text-sm font-mediu">
              {name}
            </span>
          </div>
          <Trash2 className="text-error w-4 h-4 cursor-pointer" onClick={() => removeFile(fileId)} />
        </div>

        {/* 3. 错误信息 */}
        {error && status === FileUploadStatus.ERROR && (
          <div className="w-full text-center">
            <span className="text-xs font-medium text-error">
              {error}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

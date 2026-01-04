"use client";

/**
 * 文件项文本组件
 * 文本列表形式的文件展示组件
 */

import { CheckCircle, Loader2, Trash2, RotateCcw, Clock } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import { FileUploadStatus } from "@/components/uploader/types";
import { getStatusIcon } from "@/components/uploader/utils";
import { formatFileSize, getFileTypeIcon } from "@/lib/file";
import { cn } from "@/lib/utils";

/**
 * 文件项文本组件属性
 */
export interface FileItemTextProps {
  /** 文件 ID */
  fileId: string;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 文件项文本组件
 */
export const FileItemText: React.FC<FileItemTextProps> = ({
  fileId,
  className,
}) => {
  const { getFileInfo, removeFile, retryUpload } = useUpload();
  const { readonly } = useLayout();

  // 获取文件信息
  const fileInfo = getFileInfo(fileId);
  if (!fileInfo) return null;

  const { name, size, progress, status, error, type = "" } = fileInfo;

  // 判断是否可以重试
  const canRetry = status === FileUploadStatus.ERROR && fileInfo.file !== null;

  return (
    <div
      className={cn(
        "dark:border-border space-y-2 rounded-lg border p-3 transition-all duration-200",
        status === FileUploadStatus.SUCCESS &&
          "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20",
        status === FileUploadStatus.ERROR &&
          "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20",
        status === FileUploadStatus.UPLOADING &&
          "animate-pulse border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20",
        className,
      )}
    >
      {/* 文件信息行 */}
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center space-x-2">
          {/* 文件类型图标 */}
          <div className="flex-shrink-0">{getFileTypeIcon(type || name)}</div>

          {/* 文件名 */}
          <span className="text-foreground truncate text-sm font-medium">
            {name}
          </span>

          {/* 状态图标 */}
          <div className="flex-shrink-0">{getStatusIcon(status)}</div>
        </div>

        <div className="flex flex-shrink-0 items-center space-x-2">
          {/* 进度百分比 */}
          <span className="text-muted-foreground text-sm font-medium">
            {Math.round(progress)}%
          </span>

          {/* 操作按钮（只读模式下隐藏） */}
          {!readonly && (
            <div className="flex items-center space-x-1">
              {canRetry && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => retryUpload(fileId)}
                  className="h-7 w-7 text-blue-600 hover:bg-blue-100 hover:text-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20 dark:hover:text-blue-300"
                  title="重试上传"
                >
                  <RotateCcw className="h-3 w-3" />
                </Button>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeFile(fileId)}
                className="h-7 w-7 text-red-600 hover:bg-red-100 hover:text-red-800 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300"
                title="删除文件"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 进度条 */}
      <div className="space-y-1">
        <Progress value={progress} className="h-2 w-full" />

        {/* 状态和文件大小信息 */}
        <div className="flex items-center justify-between text-xs">
          <div className="text-muted-foreground">
            {size > 0 && <span>{formatFileSize(size)}</span>}
          </div>

          <div className="flex items-center space-x-2">
            {error && status === FileUploadStatus.ERROR && (
              <span className="font-medium text-red-600 dark:text-red-400">
                {error}
              </span>
            )}

            {status === FileUploadStatus.SUCCESS && (
              <span className="flex items-center space-x-1 font-medium text-green-600 dark:text-green-400">
                <CheckCircle className="h-3 w-3" />
                <span>上传成功</span>
              </span>
            )}

            {status === FileUploadStatus.UPLOADING && (
              <span className="flex items-center space-x-1 font-medium text-blue-600 dark:text-blue-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>上传中...</span>
              </span>
            )}
            {status === FileUploadStatus.PENDING && (
              <span className="text-muted-foreground flex items-center space-x-1 font-medium">
                <Clock className="h-3 w-3" />
                <span>等待上传</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

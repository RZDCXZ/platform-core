/**
 * UI 图标工具
 *
 * 提供上传状态图标和文件类型图标的获取功能，
 * 用于在 UI 组件中显示对应的可视化状态。
 */

import {
  CheckCircle,
  XCircle,
  Loader2,
  Clock,
} from "lucide-react";
import React from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import { cn } from "@/lib/utils";

/**
 * 获取状态图标
 */
export const getStatusIcon = (status: FileUploadStatus, className?: string) => {
  switch (status) {
    case FileUploadStatus.SUCCESS:
      return <CheckCircle className={cn("w-4 h-4 text-green-600 dark:text-green-400", className)} />;
    case FileUploadStatus.ERROR:
      return <XCircle className={cn("w-4 h-4 text-error", className)} />;
    case FileUploadStatus.UPLOADING:
      return <Loader2 className={cn("w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin", className)} />;
    case FileUploadStatus.PENDING:
      return <Clock className={cn("w-4 h-4 text-muted-foreground", className)} />;
    default:
      return null;
  }
};

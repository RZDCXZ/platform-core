"use client";

/**
 * 文件列表文本组件
 * 以文字列表形式展示上传文件
 */

import React from "react";

import { FileItemText } from "@/components/uploader/components/file-item/file-item-text";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import { cn } from "@/lib/utils";

/**
 * 文件列表文本属性
 */
export interface FileListTextProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 默认空状态组件
 */
const DefaultEmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-center justify-center py-8 text-center">
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

/**
 * 文件列表文本组件
 */
export const FileListText: React.FC<FileListTextProps> = ({
  className,
}) => {
  const { files } = useUpload();
  const { fileListTextConfig } = useLayout();
  const {
    showEmptyState,
    emptyStateText,
    emptyStateContent,
    className: configClassName,
  } = fileListTextConfig;

  if (!files.length && !showEmptyState) {
    return null;
  }

  return (
    <div className={cn("space-y-2", configClassName, className)}>
      {/* 文件项列表 */}
      {files.map((file) => (
        <FileItemText
          key={file.id}
          fileId={file.id}
        />
      ))}
      {/* 空状态 */}
      {files.length === 0 && showEmptyState && (
        emptyStateContent || <DefaultEmptyState text={emptyStateText} />
      )}
    </div>
  );
};

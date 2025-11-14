"use client";

/**
 * 文件列表媒体组件
 * 以卡片网格形式展示媒体文件
 */

import React from "react";

import { FileItemMedia } from "@/components/uploader/components/file-item/file-item-media";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import { cn } from "@/lib/utils";

/**
 * 文件列表媒体属性
 */
export interface FileListMediaProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 默认空状态组件
 */
const DefaultEmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-center justify-center text-center col-span-full">
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

/**
 * 获取 Flex 样式
 */
const getFlexStyles = (gap: string) => {
  const gapClass = {
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
  }[gap];

  return cn("flex items-center justify-start flex-wrap", gapClass);
};

/**
 * 文件列表媒体组件
 */
export const FileListMedia: React.FC<FileListMediaProps> = ({
  className,
}) => {
  const { files } = useUpload();
  const { fileListMediaConfig } = useLayout();
  const {
    gap,
    showEmptyState,
    emptyStateText,
    emptyStateContent,
    className: configClassName,
  } = fileListMediaConfig;

  const flexClass = getFlexStyles(gap);

  if (!files.length && !showEmptyState) {
    return null;
  }
  return (
    <div className={cn(flexClass, configClassName, className)}>
      {/* 文件列表 */}
      {files.map((file) => (
        <FileItemMedia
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


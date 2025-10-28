"use client";

/**
 * 文件项媒体组件
 * 媒体卡片形式的文件展示组件
 */

import { Eye, Edit3, Upload, Trash2 } from "lucide-react";
import React from "react";

import { FilePreviewModal, FileThumbnail } from "@/components/file-viewer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import { FileUploadStatus } from "@/components/uploader/types";
import type { AddFileCallback, FileItemMediaConfig } from "@/components/uploader/types";
import { cn } from "@/lib/utils";

/**
 * 预定义尺寸映射
 */
const SIZE_CLASSES = {
  xs: "h-12 w-12",
  sm: "h-16 w-16",
  default: "h-24 w-24",
  lg: "h-32 w-32",
  xl: "h-40 w-40",
} as const;

/**
 * 边框样式映射
 */
const BORDER_STYLE_CLASSES = {
  dashed: "border-2 border-dashed",
  solid: "border-2 border-solid",
  none: "border-0",
} as const;

/**
 * 边框圆角样式映射
 */
const BORDER_RADIUS_CLASSES = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
} as const;

/**
 * 获取文件进度卡片的样式类名
 */
const getFileItemMediaClasses = (
  config: Required<FileItemMediaConfig>,
  avatarStyle: boolean
) => {
  const {
    size,
    width,
    height,
    className,
    borderStyle,
    borderRadius,
    background,
  } = config;

  // 大小样式 - 自定义尺寸优先
  const sizeClasses = width || height
    ? ""
    : SIZE_CLASSES[size];

  // 边框样式
  const borderClasses = BORDER_STYLE_CLASSES[borderStyle];

  // 圆角样式 - 头像模式时使用圆形
  const radiusClasses = avatarStyle
    ? BORDER_RADIUS_CLASSES.full
    : BORDER_RADIUS_CLASSES[borderRadius];

  return {
    containerClasses: cn(
      "relative group",
      sizeClasses,
      className
    ),
    cardClasses: cn(
      "w-full h-full overflow-hidden",
      "transition-all duration-200 ease-in-out",
      "bg-background",
      borderClasses,
      radiusClasses,
      background
    ),
    customStyle: width || height
      ? {
          ...(width && { width }),
          ...(height && { height })
        }
      : undefined,
  };
};

/**
 * 文件项媒体组件属性
 */
export interface FileItemMediaProps {
  /** 文件 ID */
  fileId: string;
}

/**
 * 上传进度遮罩组件
 */
const UploadProgressOverlay: React.FC<{ progress: number }> = ({
  progress
}) => (
  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
    <div className="w-3/4 mb-2">
      <Progress value={progress} className="h-1 bg-white/20" />
    </div>
    <span className="text-white text-xs">{Math.round(progress)}%</span>
  </div>
);

/**
 * 操作菜单组件
 */
const ActionMenu: React.FC<{
  fileId: string;
  onSelectFile: () => void;
  onRemoveFile: () => void;
}> = ({ fileId, onSelectFile, onRemoveFile }) => {
  const { customInputs } = useLayout();
  const { addFile } = useUpload();

  // 当前活跃的自定义输入组件
  const [activeCustomInput, setActiveCustomInput] = React.useState<
    string | null
  >(null);

  const handleCustomInput = (key: string) => {
    setActiveCustomInput(key);
  };

  // 替换文件的回调 - 这里是替换而不是添加
  const handleAddFiles: AddFileCallback = (files) => {
    if (files.length > 0) {
      // 为新文件使用当前文件的 ID，实现替换
      files.forEach((file) => {
        const fileWithId = typeof file === "string"
          ? { url: file, id: fileId }
          : { ...file, id: fileId };

        addFile(fileWithId, true); // 使用 replace=true 来替换现有文件
      });
    }
    setActiveCustomInput(null);
  };

  const handleCloseCustomInput = () => {
    setActiveCustomInput(null);
  };

  // 获取当前活跃的自定义输入组件配置
  const activeInputConfig = customInputs.find(
    (input) => input.key === activeCustomInput,
  );
  const ActiveCustomComponent = activeInputConfig?.component;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Edit3 className="h-4 w-4 text-white cursor-pointer hover:scale-110 transition-transform duration-200" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40">
          <DropdownMenuItem
            onClick={onSelectFile}
            className="cursor-pointer gap-2"
          >
            <Upload className="h-4 w-4" />
            文件
          </DropdownMenuItem>
          {/* 自定义输入组件菜单项 - 在文件和删除之间 */}
          {customInputs.map((inputConfig) => (
            <DropdownMenuItem
              key={inputConfig.key}
              onClick={() => handleCustomInput(inputConfig.key)}
              className="cursor-pointer gap-2"
            >
              <div className="h-4 w-4">
                {inputConfig.icon}
              </div>
              {inputConfig.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            onClick={onRemoveFile}
            className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
            删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 自定义文件输入组件渲染 */}
      {activeCustomInput && ActiveCustomComponent && (
        <ActiveCustomComponent
          onAddFiles={handleAddFiles}
          onClose={handleCloseCustomInput}
        />
      )}
    </>
  );
};

/**
 * 悬停操作遮罩组件
 */
const HoverActionOverlay: React.FC<{
  fileId: string;
  fileName: string;
  fileType?: string;
  previewUrl?: string;
  onSelectFile: () => void;
  onRemoveFile: () => void;
  readonly?: boolean;
}> = ({
  fileId,
  fileName,
  fileType,
  previewUrl,
  onSelectFile,
  onRemoveFile,
  readonly = false,
}) => {
  const [showPreview, setShowPreview] = React.useState(false);

  const handlePreview = () => {
    if (previewUrl) {
      setShowPreview(true);
    }
  };

  return (
    <>
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
        <Eye
          className="h-4 w-4 text-white cursor-pointer hover:scale-110 transition-transform duration-200"
          onClick={handlePreview}
        />
        {!readonly && (
          <ActionMenu
            fileId={fileId}
            onSelectFile={onSelectFile}
            onRemoveFile={onRemoveFile}
          />
        )}
      </div>

      {/* 文件预览模态框 */}
      <FilePreviewModal
        open={showPreview}
        name={fileName}
        type={fileType}
        fileUrl={previewUrl}
        onClose={() => setShowPreview(false)}
      />
    </>
  );
};

/**
 * 文件项媒体组件 - 媒体卡片形式的文件展示
 */
export const FileItemMedia: React.FC<FileItemMediaProps> = ({
  fileId,
}) => {
  const { getFileInfo, removeFile, showFileUploadForReplace } = useUpload();
  const {
    fileItemMediaConfig,
    avatarStyle: layoutAvatarStyle,
    readonly
  } = useLayout();

  // 获取文件信息
  const fileInfo = getFileInfo(fileId);
  if (!fileInfo) return null;
  const { name, progress, status, previewUrl, url, file, type = "" } = fileInfo;
  const imageUrl = previewUrl || url;

  // 获取样式类名
  const { containerClasses, cardClasses, customStyle } =
    getFileItemMediaClasses(
      fileItemMediaConfig,
      layoutAvatarStyle ?? false
    );

  // 处理文件选择
  const handleSelectFile = () => {
    showFileUploadForReplace(fileId);
  };

  // 处理文件删除
  const handleRemoveFile = (): void => {
    removeFile(fileId);
  };

  return (
    <div className={containerClasses} style={customStyle}>
      {/* 主容器 */}
      <div className={cn(
        cardClasses,
        status === FileUploadStatus.SUCCESS &&
          "border-solid border-muted-foreground/20",
        status === FileUploadStatus.ERROR &&
          "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/20",
        status === FileUploadStatus.UPLOADING &&
          "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/20"
      )}>
        <div className="relative w-full h-full">
          {/* 文件缩略图 */}
          <FileThumbnail
            fileUrl={file || imageUrl || ""}
            name={name}
            type={type}
            // previewUrl={imageUrl}
            avatarStyle={layoutAvatarStyle ?? false}
          />

          {/* 上传进度遮罩 */}
          {status === FileUploadStatus.UPLOADING && (
            <UploadProgressOverlay progress={progress} />
          )}

          {/* 悬停操作遮罩 - 只要不在上传中和待上传状态就显示，只读模式只显示预览 */}
          {status !== FileUploadStatus.UPLOADING &&
           status !== FileUploadStatus.PENDING && (
            <HoverActionOverlay
              fileId={fileId}
              fileName={name}
              fileType={type}
              previewUrl={imageUrl || url}
              onSelectFile={handleSelectFile}
              onRemoveFile={handleRemoveFile}
              readonly={readonly}
            />
          )}
        </div>
      </div>
    </div>
  );
};


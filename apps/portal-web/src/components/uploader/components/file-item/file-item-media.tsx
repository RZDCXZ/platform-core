"use client";

/**
 * 文件项媒体组件
 * 媒体卡片形式的文件展示组件
 */

import { Edit3, Loader2, Trash2, Upload } from "lucide-react";
import React from "react";

import type { CustomButtonConfig } from "@/components/file-viewer";
import { FileThumbnail } from "@/components/file-viewer";
import { TextTruncate } from "@/components/text-truncate";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import type {
  FileInputCallback,
  FileItemMediaConfig,
} from "@/components/uploader/types";
import { FileUploadStatus } from "@/components/uploader/types";
import { cn } from "@/lib/utils";

/**
 * 预定义尺寸映射
 */
const SIZE_CLASSES = {
  xs: "h-11 w-11",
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
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

/**
 * 背景样式映射
 */
export const BACKGROUND_CLASSES = {
  muted: "bg-muted",
  transparent: "bg-transparent",
  white: "bg-white",
  gray: "bg-foreground/10",
} as const;

/**
 * 获取文件进度卡片的样式类名
 */
const getFileItemMediaClasses = (
  config: Required<FileItemMediaConfig>,
  avatarStyle: boolean,
) => {
  const {
    size,
    width,
    height,
    className,
    borderStyle,
    borderRadius,
    background,
    errorClassName,
  } = config;

  // 大小样式 - 自定义尺寸优先
  const sizeClasses = width || height ? "" : SIZE_CLASSES[size];

  // 边框样式
  const borderClasses = BORDER_STYLE_CLASSES[borderStyle];

  // 圆角样式 - 头像模式时使用圆形
  const radiusClasses = avatarStyle
    ? BORDER_RADIUS_CLASSES.full
    : BORDER_RADIUS_CLASSES[borderRadius];

  // 背景样式
  const backgroundClasses = BACKGROUND_CLASSES[background];

  return {
    containerClasses: cn("relative group", sizeClasses, className),
    cardClasses: cn(
      "w-full h-full overflow-hidden",
      "transition-all duration-200 ease-in-out",
      "bg-background",
      borderClasses,
      radiusClasses,
      backgroundClasses,
    ),
    customStyle:
      width || height
        ? {
            ...(width && { width }),
            ...(height && { height }),
          }
        : undefined,
    errorClassName,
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
  progress,
}) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
    <div className="mb-2 w-3/4">
      <Progress value={progress} className="h-1 bg-white/20" />
    </div>
    <span className="text-xs text-white">{Math.round(progress)}%</span>
  </div>
);

/**
 * 处理进度遮罩组件
 */
const ProcessingProgressOverlay: React.FC = () => (
  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
    {/* Lucide React Loading 图标 */}
    <Loader2 className="h-6 w-6 animate-spin text-white" />
  </div>
);

/**
 * 编辑操作下拉菜单组件
 */
const EditDropdownMenu: React.FC<{
  fileId: string;
  onSelectFile: () => void;
  onRemoveFile: () => void;
  children: React.ReactNode;
}> = ({ fileId, onSelectFile, onRemoveFile, children }) => {
  const { itemCustomInputs, enableDelete } = useLayout();
  const { addFileAdvanced, getFileInfo } = useUpload();

  // 当前活跃的自定义输入组件
  const [activeCustomInput, setActiveCustomInput] = React.useState<
    string | null
  >(null);

  const handleCustomInput = (key: string) => {
    setActiveCustomInput(key);
  };

  // 替换文件的回调 - 这里是替换而不是添加
  const handleFilesChange: FileInputCallback = (files) => {
    if (files.length > 0) {
      // 为新文件使用当前文件的 ID，实现替换
      files.forEach((file) => {
        const fileWithId =
          typeof file === "string"
            ? { url: file, id: fileId }
            : { ...file, id: fileId };

        addFileAdvanced(fileWithId, true); // 使用 update=true 来更新现有文件
      });
    }
    setActiveCustomInput(null);
  };

  const handleCloseCustomInput = () => {
    setActiveCustomInput(null);
  };

  // 获取当前文件信息
  const currentFile = getFileInfo(fileId);
  const currentFileWithId = currentFile
    ? { ...currentFile, id: fileId }
    : undefined;

  // 获取当前活跃的自定义输入组件配置
  const activeInputConfig = itemCustomInputs.find(
    (input) => input.key === activeCustomInput,
  );
  const ActiveCustomComponent = activeInputConfig?.component;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40">
          <DropdownMenuItem
            onClick={onSelectFile}
            className="cursor-pointer gap-2"
          >
            <Upload className="h-4 w-4" />
            文件
          </DropdownMenuItem>
          {/* 自定义输入组件菜单项 - 在文件和删除之间 */}
          {itemCustomInputs.map((inputConfig) => (
            <DropdownMenuItem
              key={inputConfig.key}
              onClick={() => handleCustomInput(inputConfig.key)}
              className="cursor-pointer gap-2"
            >
              <div className="h-4 w-4">{inputConfig.icon}</div>
              {inputConfig.label}
            </DropdownMenuItem>
          ))}
          {enableDelete && (
            <DropdownMenuItem
              onClick={onRemoveFile}
              className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
              删除
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 自定义文件输入组件渲染 */}
      {activeCustomInput && ActiveCustomComponent && (
        <ActiveCustomComponent
          onFilesChange={handleFilesChange}
          currentFile={currentFileWithId}
          onClose={handleCloseCustomInput}
          mode="update"
        />
      )}
    </>
  );
};

/**
 * 文件项媒体组件 - 媒体卡片形式的文件展示
 */
export const FileItemMedia: React.FC<FileItemMediaProps> = ({ fileId }) => {
  const { getFileInfo, removeFile, showFileUploadForReplace } = useUpload();
  const {
    fileItemMediaConfig,
    avatarStyle: layoutAvatarStyle,
    readonly,
  } = useLayout();

  // 获取文件信息
  const fileInfo = getFileInfo(fileId);

  // 处理文件选择
  const handleSelectFile = () => {
    showFileUploadForReplace(fileId);
  };

  // 处理文件删除
  const handleRemoveFile = (): void => {
    removeFile(fileId);
  };

  // 如果文件信息不存在，返回 null
  if (!fileInfo) return null;

  const { name, progress, status, url, file, type = "", error } = fileInfo;

  // 获取样式类名
  const { containerClasses, cardClasses, customStyle, errorClassName } =
    getFileItemMediaClasses(fileItemMediaConfig, layoutAvatarStyle ?? false);

  // 检查是否应该显示编辑按钮
  const shouldShowEditButton =
    !readonly &&
    status !== FileUploadStatus.UPLOADING &&
    status !== FileUploadStatus.PENDING &&
    status !== FileUploadStatus.PROCESSING &&
    status !== FileUploadStatus.UPLOADED_PENDING_PROCESS;

  // 创建编辑按钮组件 - 内部包含下拉菜单逻辑
  const EditButton: React.ComponentType<React.SVGProps<SVGSVGElement>> = () => (
    <EditDropdownMenu
      fileId={fileId}
      onSelectFile={handleSelectFile}
      onRemoveFile={handleRemoveFile}
    >
      <Edit3 className="h-4 w-4 text-white transition-transform duration-200 hover:scale-110" />
    </EditDropdownMenu>
  );

  // 创建编辑按钮配置，使用 FileThumbnailV2 的 buttons 属性
  const customButtons: CustomButtonConfig[] = [];

  // 如果应该显示编辑按钮，将其添加到按钮数组
  if (shouldShowEditButton) {
    customButtons.push({
      key: "edit",
      icon: EditButton,
      title: "编辑",
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        // 点击事件由 EditDropdownMenu 内部处理
      },
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div className={containerClasses} style={customStyle}>
        {/* 主容器 */}
        <div
          className={cn(
            cardClasses,
            status === FileUploadStatus.SUCCESS &&
              "border-muted-foreground/20 border-solid",
            status === FileUploadStatus.ERROR &&
              "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/20",
            status === FileUploadStatus.UPLOADING &&
              "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/20",
            (status === FileUploadStatus.PROCESSING ||
              status === FileUploadStatus.UPLOADED_PENDING_PROCESS) &&
              "border-orange-300 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/20",
          )}
        >
          <div className="relative h-full w-full">
            {/* 上传进度遮罩 - 在缩略图之上显示 */}
            {status === FileUploadStatus.UPLOADING && (
              <div className="absolute inset-0 z-30">
                <UploadProgressOverlay progress={progress} />
              </div>
            )}

            {/* 处理进度遮罩 - 显示文件处理进度 */}
            {(status === FileUploadStatus.PROCESSING ||
              status === FileUploadStatus.UPLOADED_PENDING_PROCESS) && (
              <div className="absolute inset-0 z-30">
                <ProcessingProgressOverlay />
              </div>
            )}

            {/* 使用 FileThumbnail，使用其内置的按钮系统 */}
            <FileThumbnail
              name={name}
              type={type}
              fileUrl={file || url || ""}
              size={undefined} // 使用容器的完整尺寸
              rounded={
                layoutAvatarStyle ? "full" : fileItemMediaConfig.borderRadius
              }
              objectFit="cover"
              // enablePreview={!readonly}
              buttons={customButtons}
              className="h-full w-full"
            />
          </div>
        </div>
      </div>

      {/* 错误信息显示 */}
      {status === FileUploadStatus.ERROR && error && (
        <TextTruncate
          className={cn("text-destructive break-all text-sm", errorClassName)}
          text={error}
        ></TextTruncate>
      )}
    </div>
  );
};

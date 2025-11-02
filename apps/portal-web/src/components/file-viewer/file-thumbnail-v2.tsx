"use client";

/**
 * 文件缩略图组件 V2
 *
 * 基于 generateThumbnail 函数实现的第二版缩略图组件，专注于动态生成缩略图。
 * 与 V1 版本相比，V2 更加注重缩略图的生成质量和可定制性。
 *
 * 主要特性：
 * - 使用统一的 generateThumbnail API 生成缩略图
 * - 支持更细粒度的缩略图配置
 * - 改进的加载状态和错误处理
 * - 更好的性能优化和缓存机制
 */

import { Loader2, AlertTriangle, Eye, Download, Share2, Trash2, Edit, Copy } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";

import { getFileTypeIcon, isImageType } from "@/lib/file";
import { generateThumbnail } from "@/lib/file/thumbnail";
import type {
  ThumbnailOptions,
  ImageThumbnailOptions,
  VideoThumbnailOptions,
  PDFThumbnailOptions,
} from "@/lib/file/thumbnail/types";
import { cn } from "@/lib/utils";

import { FilePreviewModal } from "./file-preview-modal";

import type { FileInfo } from "./types/file-info";

/**
 * 缩略图状态
 */
type ThumbnailState = {
  /** 缩略图URL */
  url: string | null;
  /** 加载状态 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
};

/**
 * 自定义按钮配置
 */
export interface CustomButtonConfig {
  /** 按钮唯一标识符 */
  key: string;
  /** 按钮图标 (Lucide React 图标组件) */
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** 按钮标题（hover 时显示） */
  title: string;
  /** 点击事件处理函数 */
  onClick: (e: React.MouseEvent) => void;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 创建预览按钮配置（简化版，用于预设组件）
 */
export const createPreviewButton = (
  fileInfo: Pick<FileInfo, "name" | "fileUrl" | "type" | "previewUrl">,
  options: {
    title?: string;
    onOpen?: () => void;
    onClose?: () => void;
  } = {}
): CustomButtonConfig => {
  return {
    key: "preview",
    icon: Eye,
    title: options.title || "预览文件",
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      options.onOpen?.();
      // 注意：这个简化版不包含模态框实现
      // 已废弃：请使用组件的内置预览功能 (enablePreview)
    }
  };
};

/**
 * 文件缩略图V2组件属性
 */
export interface FileThumbnailV2Props extends FileInfo {
  /** 容器尺寸 */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  /** 圆角样式 */
  rounded?: "default" | "sm" | "md" | "lg" | "xl" | "full" | "none";
  /** 自定义样式类名 */
  className?: string;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 是否显示文件名 */
  showFileName?: boolean;
  /** 文件名显示的最大行数 */
  nameLines?: number;
  /** 图标大小 */
  iconSize?: "sm" | "md" | "lg" | "xl";
  /** 背景样式 */
  background?: "muted" | "transparent" | "white" | "gray";
  /** 缩略图生成选项 */
  thumbnailOptions?: ThumbnailOptions;
  /** 是否启用缩略图生成（关闭时仅显示图标） */
  enableThumbnail?: boolean;
  /** 是否显示错误状态 */
  showErrorState?: boolean;
  /** 是否启用预览功能 */
  enablePreview?: boolean;
  /** 预览按钮标题 */
  previewTitle?: string;
  /** 自定义按钮配置 */
  buttons?: CustomButtonConfig[];
  /** 自定义按钮布局方式 */
  buttonsLayout?: "horizontal" | "vertical" | "grid";
  /** 缩略图生成失败时的回调 */
  onThumbnailError?: (error: string) => void;
  /** 缩略图生成成功时的回调 */
  onThumbnailGenerated?: (url: string) => void;
  /** 预览打开时的回调 */
  onPreviewOpen?: () => void;
  /** 预览关闭时的回调 */
  onPreviewClose?: () => void;
}

/**
 * 图标大小映射
 */
const ICON_SIZE_MAP = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
  xl: "w-12 h-12"
} as const;

/**
 * 背景样式映射
 */
const BACKGROUND_MAP = {
  muted: "bg-muted",
  transparent: "bg-transparent",
  white: "bg-white",
  gray: "bg-gray-100 dark:bg-gray-800"
} as const;

/**
 * 圆角样式映射
 */
const ROUNDED_MAP = {
  none: "rounded",
  default: "rounded",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full"
} as const;

/**
 * 容器尺寸映射
 */
const SIZE_MAP = {
  xs: "w-8 h-8",     // 32px
  sm: "w-12 h-12",   // 48px
  md: "w-16 h-16",   // 64px
  lg: "w-24 h-24",   // 96px
  xl: "w-32 h-32",   // 128px
  "2xl": "w-40 h-40" // 160px
} as const;

/**
 * 默认缩略图选项
 */
const DEFAULT_THUMBNAIL_OPTIONS: ThumbnailOptions = {
  quality: 0.8,
  maxWidth: 400,
  maxHeight: 400,
};

/**
 * 文件缩略图组件 V2
 */
export const FileThumbnailV2: React.FC<FileThumbnailV2Props> = ({
  name,
  type = "",
  previewUrl,
  fileUrl,
  size = "sm",
  rounded = "default",
  className,
  objectFit = "cover",
  showFileName = false,
  nameLines = 2,
  iconSize = "lg",
  background = "muted",
  thumbnailOptions = DEFAULT_THUMBNAIL_OPTIONS,
  enableThumbnail = true,
  showErrorState = false,
  enablePreview = true,
  previewTitle,
  buttons = [],
  buttonsLayout = "horizontal",
  onThumbnailError,
  onThumbnailGenerated,
  onPreviewOpen,
  onPreviewClose,
}) => {
  const [thumbnailState, setThumbnailState] = useState<ThumbnailState>({
    url: null,
    loading: false,
    error: null,
  });

  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // 获取文件源
  const getFileSource = useCallback(() => {
    if (fileUrl) return fileUrl;
    return null;
  }, [fileUrl]);

  // 打开预览
  const handlePreviewOpen = useCallback(() => {
    setPreviewModalOpen(true);
    onPreviewOpen?.();
  }, [onPreviewOpen]);

  // 关闭预览
  const handlePreviewClose = useCallback(() => {
    setPreviewModalOpen(false);
    onPreviewClose?.();
  }, [onPreviewClose]);

  // 检查是否可以预览
  const canPreview = useCallback(() => {
    return enablePreview && (fileUrl || previewUrl);
  }, [enablePreview, fileUrl, previewUrl]);

  // 创建内置预览按钮
  const previewButton: CustomButtonConfig | null = useMemo(() => {
    if (!canPreview()) return null;

    return {
      key: "preview",
      icon: Eye,
      title: previewTitle || "预览文件",
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        handlePreviewOpen();
      }
    };
  }, [canPreview, previewTitle, handlePreviewOpen]);

  // 合并内置预览按钮和自定义按钮
  const allButtons = useMemo(() => {
    const finalButtons: CustomButtonConfig[] = [];

    // 先添加预览按钮（如果启用）
    if (previewButton) {
      finalButtons.push(previewButton);
    }

    // 再添加自定义按钮
    finalButtons.push(...buttons);

    return finalButtons;
  }, [previewButton, buttons]);

  // 生成缩略图
  const generateFileThumbnail = useCallback(async () => {
    const source = getFileSource();
    if (!source || !enableThumbnail) return;

    setThumbnailState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await generateThumbnail(source, thumbnailOptions);

      if (result.error) {
        setThumbnailState({
          url: null,
          loading: false,
          error: result.error,
        });
        onThumbnailError?.(result.error);
      } else if (result.url) {
        setThumbnailState({
          url: result.url,
          loading: false,
          error: null,
        });
        onThumbnailGenerated?.(result.url);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "缩略图生成失败";
      setThumbnailState({
        url: null,
        loading: false,
        error: errorMessage,
      });
      onThumbnailError?.(errorMessage);
    }
  }, [getFileSource, enableThumbnail, thumbnailOptions, onThumbnailError, onThumbnailGenerated]);

  // 当文件源或选项变化时重新生成缩略图
  useEffect(() => {
    const source = getFileSource();
    if (source && enableThumbnail) {
      generateFileThumbnail();
    } else {
      setThumbnailState({ url: null, loading: false, error: null });
    }
  }, [generateFileThumbnail, enableThumbnail, getFileSource]);

  // 文件名行数限制类名
  const nameLimitClass = nameLines === 1
    ? "line-clamp-1"
    : nameLines === 2
    ? "line-clamp-2"
    : nameLines === 3
    ? "line-clamp-3"
    : "";

  // 确定显示的内容类型和数据
  let displayContent: {
    type: "image" | "icon" | "loading" | "error";
    src?: string;
    alt?: string;
  } = { type: "icon" };

  // 优先级判断：previewUrl > 图片文件 > 生成的缩略图 > 加载状态 > 错误状态(如果启用) > 默认图标
  if (previewUrl) {
    displayContent = {
      type: "image",
      src: previewUrl,
      alt: name || "文件预览"
    };
  } else if (isImageType(type || fileUrl || "") && fileUrl && typeof fileUrl === "string") {
    displayContent = {
      type: "image",
      src: fileUrl,
      alt: name || "图片预览"
    };
  } else if (thumbnailState.url) {
    displayContent = {
      type: "image",
      src: thumbnailState.url,
      alt: name || "文件缩略图"
    };
  } else if (thumbnailState.loading) {
    displayContent = { type: "loading" };
  } else if (thumbnailState.error && showErrorState) {
    displayContent = { type: "error" };
  }

  // 统一的固定容器结构
  return (
    <>
      <div
        className={cn(
          // 基础样式
          "relative overflow-hidden flex items-center justify-center group",
          // 尺寸：如果指定了 size，使用预定义尺寸，否则使用 w-full h-full
          size ? SIZE_MAP[size] : "w-full h-full",
          // 背景和圆角
          BACKGROUND_MAP[background],
          ROUNDED_MAP[rounded],
          className
        )}
      >
        {/* 内容区域 - 根据类型显示不同内容 */}
        {displayContent.type === "image" && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- Using img for dynamic content */}
            <img
              src={displayContent.src}
              alt={displayContent.alt}
              className={cn(
                "w-full h-full",
                objectFit === "contain" ? "object-contain" :
                objectFit === "cover" ? "object-cover" :
                objectFit === "fill" ? "object-fill" :
                objectFit === "none" ? "object-none" :
                "object-scale-down"
              )}
            />
          </>
        )}

        {displayContent.type === "loading" && (
          <div className="flex flex-col items-center justify-center p-2">
            <Loader2 className={cn(ICON_SIZE_MAP[iconSize], "animate-spin text-muted-foreground")} />
          </div>
        )}

        {displayContent.type === "error" && (
          <div className="flex flex-col items-center justify-center p-2">
            <div className="mb-1" title={thumbnailState.error || "缩略图生成失败"}>
              <AlertTriangle className={cn(ICON_SIZE_MAP[iconSize], "text-orange-500")} />
            </div>
            {showFileName && name && (
              <div
                className={cn(
                  "text-muted-foreground text-xs text-center break-all leading-tight",
                  nameLimitClass
                )}
                title={name}
              >
                {name}
              </div>
            )}
          </div>
        )}

        {displayContent.type === "icon" && (
          <div className="flex flex-col items-center justify-center p-2">
            <div className="mb-1">
              {getFileTypeIcon(
                type || name || (typeof fileUrl === "string" ? fileUrl : fileUrl instanceof File ? fileUrl.name : ""),
                cn(ICON_SIZE_MAP[iconSize], "text-muted-foreground")
              )}
            </div>
            {showFileName && name && (
              <div
                className={cn(
                  "text-muted-foreground text-xs text-center break-all leading-tight",
                  nameLimitClass
                )}
                title={name}
              >
                {name}
              </div>
            )}
          </div>
        )}

        {/* 文件名叠加层 - 仅在图片模式且启用文件名显示时显示 */}
        {displayContent.type === "image" && showFileName && name && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1">
            <div className={cn("text-center", nameLimitClass)} title={name}>
              {name}
            </div>
          </div>
        )}

        {/* 悬停操作蒙板 */}
        {allButtons.length > 0 && (
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <div
              className={cn(
                "flex gap-2 items-center",
                buttonsLayout === "vertical" ? "flex-col" :
                buttonsLayout === "grid" && allButtons.length > 2 ? "grid grid-cols-2 gap-1" :
                "flex-row"
              )}
            >
              {/* 按钮 */}
              {allButtons.map((button: CustomButtonConfig) => {
                const IconComponent = button.icon;
                return (
                  <button
                    key={button.key}
                    type="button"
                    className={cn(
                      "flex items-center justify-center p-0 transition-colors duration-200 cursor-pointer",
                      button.className
                    )}
                    onClick={button.onClick}
                    title={button.title}
                  >
                    <IconComponent className="h-5 w-5 text-white hover:scale-110 transition-transform duration-200" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 预览模态框 */}
      {enablePreview && (
        <FilePreviewModal
          open={previewModalOpen}
          title={previewTitle || name}
          name={name}
          type={type}
          previewUrl={previewUrl}
          fileUrl={fileUrl}
          onClose={handlePreviewClose}
        />
      )}
    </>
  );
};

/**
 * 预设样式的文件缩略图V2组件
 */

/**
 * 卡片样式缩略图（默认样式）
 */
export const FileThumbnailV2Card: React.FC<Omit<FileThumbnailV2Props, "background" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} background="muted" iconSize="lg" />
);

/**
 * 头像样式缩略图
 */
export const FileThumbnailV2Avatar: React.FC<Omit<FileThumbnailV2Props, "rounded" | "background" | "showFileName">> = (props) => (
  <FileThumbnailV2 {...props} rounded="full" background="gray" showFileName={false} iconSize="md" />
);

/**
 * 紧凑样式缩略图（较小的图标，不显示文件名）
 */
export const FileThumbnailV2Compact: React.FC<Omit<FileThumbnailV2Props, "showFileName" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} showFileName={false} iconSize="md" />
);

/**
 * 列表样式缩略图（单行文件名）
 */
export const FileThumbnailV2List: React.FC<Omit<FileThumbnailV2Props, "nameLines" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} nameLines={1} iconSize="sm" />
);

/**
 * 圆角卡片样式缩略图
 */
export const FileThumbnailV2Rounded: React.FC<Omit<FileThumbnailV2Props, "rounded" | "background">> = (props) => (
  <FileThumbnailV2 {...props} rounded="lg" background="muted" />
);

/**
 * 带错误状态的缩略图
 */
export const FileThumbnailV2WithError: React.FC<Omit<FileThumbnailV2Props, "showErrorState">> = (props) => (
  <FileThumbnailV2 {...props} showErrorState={true} />
);

/**
 * 小尺寸缩略图 (48px)
 */
export const FileThumbnailV2Small: React.FC<Omit<FileThumbnailV2Props, "size" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} size="sm" iconSize="sm" />
);

/**
 * 中等尺寸缩略图 (64px)
 */
export const FileThumbnailV2Medium: React.FC<Omit<FileThumbnailV2Props, "size" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} size="md" iconSize="md" />
);

/**
 * 大尺寸缩略图 (96px)
 */
export const FileThumbnailV2Large: React.FC<Omit<FileThumbnailV2Props, "size" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} size="lg" iconSize="lg" />
);

/**
 * 超大尺寸缩略图 (128px)
 */
export const FileThumbnailV2ExtraLarge: React.FC<Omit<FileThumbnailV2Props, "size" | "iconSize">> = (props) => (
  <FileThumbnailV2 {...props} size="xl" iconSize="xl" />
);

/**
 * 带预览功能的缩略图
 */
export const FileThumbnailV2WithPreview: React.FC<Omit<FileThumbnailV2Props, "enablePreview">> = (props) => (
  <FileThumbnailV2 {...props} enablePreview={true} />
);

/**
 * 带预览功能的大尺寸缩略图
 */
export const FileThumbnailV2LargeWithPreview: React.FC<Omit<FileThumbnailV2Props, "size" | "iconSize" | "enablePreview">> = (props) => (
  <FileThumbnailV2 {...props} size="lg" iconSize="lg" enablePreview={true} />
);

/**
 * 高质量缩略图（使用更高的质量设置）
 */
export const FileThumbnailV2HQ: React.FC<Omit<FileThumbnailV2Props, "thumbnailOptions">> = (props) => (
  <FileThumbnailV2
    {...props}
    thumbnailOptions={{
      quality: 0.95,
      maxWidth: 800,
      maxHeight: 800,
    }}
  />
);

/**
 * 快速缩略图（使用较低质量但更快的生成速度）
 */
export const FileThumbnailV2Fast: React.FC<Omit<FileThumbnailV2Props, "thumbnailOptions">> = (props) => (
  <FileThumbnailV2
    {...props}
    thumbnailOptions={{
      quality: 0.6,
      maxWidth: 200,
      maxHeight: 200,
    }}
  />
);

/**
 * 视频缩略图（专门针对视频文件优化）
 */
export const FileThumbnailV2Video: React.FC<Omit<FileThumbnailV2Props, "thumbnailOptions">> = (props) => (
  <FileThumbnailV2
    {...props}
    thumbnailOptions={{
      quality: 0.8,
      maxWidth: 400,
      maxHeight: 300,
      seekTime: 1, // 视频1秒处截取
    } as VideoThumbnailOptions}
  />
);

/**
 * PDF缩略图（专门针对PDF文件优化）
 */
export const FileThumbnailV2PDF: React.FC<Omit<FileThumbnailV2Props, "thumbnailOptions">> = (props) => (
  <FileThumbnailV2
    {...props}
    thumbnailOptions={{
      quality: 0.9,
      maxWidth: 400,
      maxHeight: 500,
      scale: 1.5, // PDF缩放比例
      pageNumber: 1, // 第一页
    } as PDFThumbnailOptions}
  />
);

/**
 * 图片缩略图（专门针对图片文件优化）
 */
export const FileThumbnailV2Image: React.FC<Omit<FileThumbnailV2Props, "thumbnailOptions">> = (props) => (
  <FileThumbnailV2
    {...props}
    thumbnailOptions={{
      quality: 0.85,
      maxWidth: 600,
      maxHeight: 600,
      format: "webp", // 使用WebP格式
    } as ImageThumbnailOptions}
  />
);

/**
 * 带下载和分享按钮的缩略图
 */
export const FileThumbnailV2WithActions: React.FC<
  Omit<FileThumbnailV2Props, "enablePreview" | "buttons"> & {
    onDownload?: () => void;
    onShare?: () => void;
  }
> = ({ onDownload, onShare, ...props }) => (
  <FileThumbnailV2
    {...props}
    enablePreview={true}
    buttons={[
      ...(onDownload ? [{
        key: "download",
        icon: Download,
        title: "下载文件",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onDownload();
        }
      }] : []),
      ...(onShare ? [{
        key: "share",
        icon: Share2,
        title: "分享文件",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onShare();
        }
      }] : [])
    ]}
  />
);

/**
 * 带编辑操作的缩略图
 */
export const FileThumbnailV2WithEdit: React.FC<
  Omit<FileThumbnailV2Props, "buttons" | "buttonsLayout"> & {
    onEdit?: () => void;
    onCopy?: () => void;
    onDelete?: () => void;
  }
> = ({ onEdit, onCopy, onDelete, ...props }) => (
  <FileThumbnailV2
    {...props}
    buttonsLayout="grid"
    buttons={[
      ...(onEdit ? [{
        key: "edit",
        icon: Edit,
        title: "编辑文件",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onEdit();
        }
      }] : []),
      ...(onCopy ? [{
        key: "copy",
        icon: Copy,
        title: "复制文件",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onCopy();
        }
      }] : []),
      ...(onDelete ? [{
        key: "delete",
        icon: Trash2,
        title: "删除文件",
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          onDelete();
        },
        className: "hover:bg-red-500/30"
      }] : [])
    ]}
  />
);

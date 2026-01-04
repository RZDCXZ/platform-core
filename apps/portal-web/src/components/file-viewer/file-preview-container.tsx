/**
 * 文件预览容器组件
 *
 * 统一的文件预览容器，负责：
 * 1. 根据文件类型选择合适的预览组件
 * 2. 管理预览状态（加载、成功、错误）
 * 3. 提供统一的状态展示（加载动画、错误信息等）
 */

"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import React, { useMemo } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import type { FilePreviewProps } from "@/components/file-viewer/types/preview";
import { PreviewState } from "@/components/file-viewer/types/preview";
import {
  getFileTypeIcon,
  isAudioType,
  isImageType,
  isPDFType,
  isRiveType,
  isTextType,
  isVideoType,
  generateFilePreview,
} from "@/lib/file";
import { cn } from "@/lib/utils";

import { AudioPreviewComponent } from "./components/preview/audio-preview-component";
import { ImagePreviewComponent } from "./components/preview/image-preview-component";
import { PDFPreviewComponent } from "./components/preview/pdf-preview-component";
import { RivePreviewComponent } from "./components/preview/rive-preview-component";
import { TextPreviewComponent } from "./components/preview/text-preview-component";
import { VideoPreviewComponent } from "./components/preview/video-preview-component";

/**
 * 文件预览容器组件
 *
 * 可以独立使用，也可以作为 Modal 的内容部分
 */
export const FilePreviewContainer: React.FC<FilePreviewProps> = ({
  name,
  type = "",
  fileUrl,
  className,
  background = "transparent",
  previewConfig,
}) => {
  const { state, error, setLoading, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING,
  );

  const previewToUse = useMemo(() => {
    if (!fileUrl) {
      return null;
    }
    if (fileUrl instanceof File) {
      return fileUrl;
    }
    return generateFilePreview(fileUrl);
  }, [fileUrl]);

  React.useEffect(() => {
    // 当 fileUrl 或 type 改变时，先重置为加载状态
    setLoading();

    // 检查是否有可用的文件源
    if (!fileUrl) {
      setError("没有可用的文件源");
      return;
    }

    // 检查是否为支持的文件类型
    const fileSource = type || fileUrl || "";
    const isSupported =
      isImageType(fileSource) ||
      isVideoType(fileSource) ||
      isAudioType(fileSource) ||
      isPDFType(fileSource) ||
      isRiveType(fileSource) ||
      isTextType(fileSource);

    if (!isSupported) {
      setError("暂不支持预览此文件类型");
      return;
    }

    setSuccess();
  }, [type, fileUrl, setLoading, setSuccess, setError]);

  // 背景样式映射
  const backgroundClassName = {
    white: "bg-white",
    black: "bg-black",
    transparent: "bg-transparent",
    muted: "bg-gray-50 dark:bg-gray-800",
  }[background];

  // 统一的容器样式类名
  const containerClassName = cn(
    "relative w-full h-full flex items-center justify-center",
    backgroundClassName,
    className,
  );

  // 加载状态
  if (state === PreviewState.LOADING) {
    return (
      <div className={containerClassName}>
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <Loader2 className="text-muted-foreground mb-3 h-8 w-8 animate-spin" />
          <div className="text-muted-foreground text-sm">准备预览...</div>
        </div>
      </div>
    );
  }

  // 错误状态
  if (state === PreviewState.ERROR) {
    return (
      <div
        className={cn(containerClassName, "bg-red-50 dark:bg-red-900/20")}
        title={error || "预览失败"}
      >
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle className="mb-3 h-8 w-8 text-red-500 dark:text-red-400" />
          <div className="mb-2 text-sm text-red-600 dark:text-red-400">
            预览失败
          </div>
          {type && (
            <div className="mt-4">
              {getFileTypeIcon(
                type || name || "",
                "w-16 h-16 text-red-400 dark:text-red-500",
              )}
            </div>
          )}
          {name && (
            <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
              {name}
            </div>
          )}
          {error && (
            <div className="mt-2 max-w-sm break-words text-xs text-red-500 dark:text-red-400">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 渲染预览内容
  const renderPreviewContent = () => {
    if (!previewToUse) return null;

    const fileSource = type || fileUrl || "";
    const isImage = isImageType(fileSource);
    const isVideo = isVideoType(fileSource);
    const isAudio = isAudioType(fileSource);
    const isPDF = isPDFType(fileSource);
    const isRive = isRiveType(fileSource);
    const isText = isTextType(fileSource);

    const handleError = (error: string) => {
      setError(error);
    };

    // 图片预览
    if (isImage && previewToUse) {
      return (
        <ImagePreviewComponent
          src={previewToUse}
          alt={name || "Image Preview"}
          name={name}
          onError={handleError}
          className={previewConfig?.image?.className}
          {...previewConfig?.image?.options}
        />
      );
    }

    // 视频预览
    if (isVideo && previewToUse) {
      return (
        <VideoPreviewComponent
          src={previewToUse}
          name={name}
          onError={handleError}
          className={previewConfig?.video?.className}
          options={previewConfig?.video?.options}
        />
      );
    }

    // 音频预览
    if (isAudio && previewToUse) {
      return (
        <AudioPreviewComponent
          src={previewToUse}
          name={name}
          onError={handleError}
          className={previewConfig?.audio?.className}
          options={previewConfig?.audio?.options}
        />
      );
    }

    // PDF预览
    if (isPDF && previewToUse) {
      return (
        <PDFPreviewComponent
          src={previewToUse}
          name={name}
          onError={handleError}
          className={previewConfig?.pdf?.className}
          {...previewConfig?.pdf?.options}
        />
      );
    }

    // Rive 预览
    if (isRive && previewToUse) {
      return (
        <RivePreviewComponent
          src={previewToUse}
          name={name}
          onError={handleError}
          className={previewConfig?.rive?.className}
          {...previewConfig?.rive?.options}
        />
      );
    }

    // 文本预览
    if (isText && previewToUse) {
      return (
        <TextPreviewComponent
          src={previewToUse}
          name={name}
          onError={handleError}
          className={previewConfig?.text?.className}
          {...(previewConfig?.text?.options || {})}
        />
      );
    }

    return null;
  };

  // 成功状态 - 显示实际内容
  return <div className={containerClassName}>{renderPreviewContent()}</div>;
};

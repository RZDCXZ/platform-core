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
import React from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import type { FilePreviewProps } from "@/components/file-viewer/types/preview";
import { PreviewState } from "@/components/file-viewer/types/preview";
import { getFileTypeIcon, isAudioType, isImageType, isPDFType, isRiveType, isTextType, isVideoType } from "@/lib/file";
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
  background = "transparent"
}) => {
  const { state, error, setSuccess, setError } = usePreviewState(PreviewState.LOADING);

  // 确定要使用的文件源
  const sourceToUse = fileUrl;

  React.useEffect(() => {
    // 检查是否有可用的文件源
    if (!sourceToUse) {
      setError("没有可用的文件源");
      return;
    }

    // 检查是否为支持的文件类型
    const fileSource = type || fileUrl || "";
    const isSupported = isImageType(fileSource) ||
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
  }, [sourceToUse, type, fileUrl, setSuccess, setError]);

  // 背景样式映射
  const backgroundClassName = {
    white: "bg-white",
    black: "bg-black",
    transparent: "bg-transparent",
    muted: "bg-gray-50 dark:bg-gray-800"
  }[background];

  // 统一的容器样式类名
  const containerClassName = cn(
    "relative w-full h-full flex items-center justify-center",
    backgroundClassName,
    className
  );

  // 加载状态
  if (state === PreviewState.LOADING) {
    return (
      <div className={containerClassName}>
        <div className="flex flex-col items-center justify-center text-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
          <div className="text-sm text-muted-foreground">准备预览...</div>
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
        <div className="flex flex-col items-center justify-center text-center p-8">
          <AlertCircle className="h-8 w-8 text-red-500 dark:text-red-400 mb-3" />
          <div className="text-sm text-red-600 dark:text-red-400 mb-2">预览失败</div>
          {type && (
            <div className="mt-4">
              {getFileTypeIcon(type || name || "", "w-16 h-16 text-red-400 dark:text-red-500")}
            </div>
          )}
          {name && (
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              {name}
            </div>
          )}
          {error && (
            <div className="text-xs text-red-500 dark:text-red-400 mt-2 max-w-sm break-words">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 渲染预览内容
  const renderPreviewContent = () => {
    if (!sourceToUse) return null;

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
    if (isImage && fileUrl) {
      return (
        <ImagePreviewComponent
          src={sourceToUse}
          alt={name || "Image Preview"}
          name={name}
          onError={handleError}
        />
      );
    }

    // 视频预览
    if (isVideo && fileUrl) {
      return (
        <VideoPreviewComponent
          src={fileUrl}
          name={name}
          onError={handleError}
        />
      );
    }

    // 音频预览
    if (isAudio && fileUrl) {
      return (
        <AudioPreviewComponent
          src={fileUrl}
          name={name}
          onError={handleError}
        />
      );
    }

    // PDF预览
    if (isPDF && fileUrl) {
      return (
        <PDFPreviewComponent
          src={fileUrl}
          name={name}
          onError={handleError}
        />
      );
    }

    // Rive 预览
    if (isRive && fileUrl) {
      return (
        <RivePreviewComponent
          src={fileUrl}
          name={name}
          onError={handleError}
        />
      );
    }

    // 文本预览
    if (isText && fileUrl) {
      return (
        <TextPreviewComponent
          src={fileUrl}
          name={name}
          onError={handleError}
        />
      );
    }

    return null;
  };

  // 成功状态 - 显示实际内容
  return <div className={containerClassName}>{renderPreviewContent()}</div>;
};

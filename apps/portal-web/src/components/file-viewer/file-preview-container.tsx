/**
 * 文件预览容器组件
 *
 * 统一的文件预览容器，负责：
 * 1. 根据文件类型选择合适的预览组件
 * 2. 管理预览状态（加载、成功、错误）
 * 3. 提供统一的状态展示（加载动画、错误信息等）
 */

"use client";

import React from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import type { FilePreviewProps } from "@/components/file-viewer/types/preview";
import { PreviewState } from "@/components/file-viewer/types/preview";
import { isAudioType, isImageType, isPDFType, isRiveType, isTextType, isVideoType } from "@/lib/file";

import { AudioPreviewComponent } from "./components/preview/audio-preview-component";
import { BasePreviewContainer } from "./components/preview/base-preview-container";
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
  const { state, setSuccess, setError } = usePreviewState(PreviewState.LOADING);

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

    // 图片预览 - 其次是图片类型的 fileUrl
    if ((isImage && fileUrl)) {
      return (
        <ImagePreviewComponent
          src={sourceToUse}
          alt={name || "Image Preview"}
          name={name}
          className={className}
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
          className={className}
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
          className={className}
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
          className={className}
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
          className={className}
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
          className={className}
          onError={handleError}
        />
      );
    }

    return null;
  };

  return (
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="准备预览..."
      errorText="预览失败"
    >
      {state === PreviewState.SUCCESS ? renderPreviewContent() : null}
    </BasePreviewContainer>
  );
};

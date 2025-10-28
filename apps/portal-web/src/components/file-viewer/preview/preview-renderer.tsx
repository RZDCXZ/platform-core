/**
 * 文件预览内容渲染器
 *
 * 负责根据文件类型渲染对应的预览组件，使用 BasePreviewContainer 统一处理状态
 */

import React from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import type { FilePreviewProps } from "@/components/file-viewer/types/preview";
import { PreviewState } from "@/components/file-viewer/types/preview";
import {
  isImageType,
  isVideoType,
  isPDFType,
  isAudioType,
  isRiveType,
  isTextType,
} from "@/components/uploader/utils";

import {
  ImagePreview,
  VideoPreview,
  PDFPreview,
  AudioPreview,
  RivePreview,
  TextPreview,
} from ".";
import { BasePreviewContainer } from "./base-preview-container";

type PreviewRendererProps = Pick<FilePreviewProps, "name" | "type" | "previewUrl" | "fileUrl" | "className" | "background">;

/**
 * 预览内容渲染器
 *
 * 重构后专注于组件选择逻辑，UI状态管理交给 BasePreviewContainer
 */
export const PreviewRenderer: React.FC<PreviewRendererProps> = ({
  name,
  type = "",
  previewUrl,
  fileUrl,
  className,
  background = "transparent"
}) => {
  const { state, setSuccess, setError } = usePreviewState(PreviewState.LOADING);

  // 确定要使用的文件源
  const sourceToUse = previewUrl || fileUrl;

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

  // 渲染预览内容的函数
  const renderPreviewContent = () => {
    if (!sourceToUse) return null;

    const fileSource = type || fileUrl || "";
    const isImage = isImageType(fileSource);
    const isVideo = isVideoType(fileSource);
    const isAudio = isAudioType(fileSource);
    const isPDF = isPDFType(fileSource);
    const isRive = isRiveType(fileSource);
    const isText = isTextType(fileSource);

    // 图片预览 - 优先使用 previewUrl，其次是图片类型的 fileUrl
    if (previewUrl || (isImage && fileUrl)) {
      return (
        <ImagePreview
          src={sourceToUse}
          alt={name || "Image Preview"}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    // 视频预览
    if (isVideo && fileUrl) {
      return (
        <VideoPreview
          src={fileUrl}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    // 音频预览
    if (isAudio && fileUrl) {
      return (
        <AudioPreview
          src={fileUrl}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    // PDF预览
    if (isPDF && fileUrl) {
      return (
        <PDFPreview
          src={fileUrl}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    // Rive 预览
    if (isRive && fileUrl) {
      return (
        <RivePreview
          src={fileUrl}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    // 文本预览
    if (isText && fileUrl) {
      return (
        <TextPreview
          src={fileUrl}
          name={name}
          type={type}
          className={className}
          background={background}
        />
      );
    }

    return null;
  };

  // 如果有错误或正在加载，使用 BasePreviewContainer 处理
  if (state !== PreviewState.SUCCESS) {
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
        {null}
      </BasePreviewContainer>
    );
  }

  // 成功状态直接返回预览组件（它们内部已有 BasePreviewContainer）
  return renderPreviewContent();
};

"use client";

import { useRive } from "@rive-app/react-canvas";
import React, { useEffect, useState } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";

import { BasePreviewContainer } from "./base-preview-container";

/**
 * Rive 预览组件属性
 */
export interface RivePreviewProps extends BasePreviewProps {
  /** 动画名称 */
  animationName?: string;
  /** 是否自动播放 */
  autoPlay?: boolean;
  /** 是否循环播放 */
  loop?: boolean;
  /** 是否显示控制栏 */
  showControls?: boolean;
}

/**
 * Rive 预览组件
 *
 * 用于预览 Rive 动画文件，使用 @rive-app/react-canvas 库
 * 使用统一的状态管理和错误处理
 */
export const RivePreview: React.FC<RivePreviewProps> = ({
  src,
  animationName,
  className,
  type = "application/octet-stream",
  name,
  background = "muted",
  autoPlay = true,
  loop: _loop = true,
  showControls: _showControls = true
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
  );
  const [riveUrl, setRiveUrl] = useState<string>("");

  // 创建和管理 Rive URL
  useEffect(() => {
    let url: string;
    let shouldCleanup = false;

    try {
      if (typeof src === "string") {
        url = src;
      } else {
        url = URL.createObjectURL(src);
        shouldCleanup = true;
      }

      setRiveUrl(url);
      setSuccess(); // URL 准备好就设置为成功状态
    } catch (error) {
      setError("Rive文件URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setSuccess, setError]);

  // 使用 Rive hook
  const { RiveComponent } = useRive({
    src: riveUrl,
    autoplay: autoPlay,
    animations: animationName ? [animationName] : undefined,
    onLoadError: () => {
      setError("Rive动画加载失败");
    }
  });

  return (
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="加载Rive动画中..."
      errorText="Rive动画加载失败"
    >
      {riveUrl && (
        <div
          className="w-auto h-auto max-w-full max-h-[80vh] flex items-center justify-center"
          style={{
            maxWidth: "100%",
            maxHeight: "80vh"
          }}
        >
          <RiveComponent />
        </div>
      )}
    </BasePreviewContainer>
  );
};

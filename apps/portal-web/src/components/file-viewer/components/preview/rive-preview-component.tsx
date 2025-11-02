/**
 * Rive预览组件（纯渲染版本）
 * 只负责渲染Rive内容，不包含状态管理逻辑
 */

"use client";

import { useRive } from "@rive-app/react-canvas";
import React, { useEffect, useState } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";

/**
 * Rive预览组件属性
 */
export interface RivePreviewComponentProps extends BasePreviewComponentProps {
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
 * 纯渲染的Rive预览组件
 */
export const RivePreviewComponent: React.FC<RivePreviewComponentProps> = ({
  src,
  animationName,
  className,
  name: _name,
  onError,
  autoPlay = true,
  loop: _loop = true,
  showControls: _showControls = true
}) => {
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
    } catch (error) {
      onError?.("Rive文件URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

  // 使用 Rive hook
  const { RiveComponent } = useRive({
    src: riveUrl,
    autoplay: autoPlay,
    animations: animationName ? [animationName] : undefined,
    onLoadError: () => {
      onError?.("Rive动画加载失败");
    }
  });

  if (!riveUrl) {
    return null;
  }

  return (
    <div
      className={`w-auto h-auto max-w-full max-h-[80vh] flex items-center justify-center ${className || ""}`}
      style={{
        maxWidth: "100%",
        maxHeight: "80vh"
      }}
    >
      <RiveComponent />
    </div>
  );
};

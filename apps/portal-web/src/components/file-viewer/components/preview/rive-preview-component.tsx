/**
 * Rive预览组件（纯渲染版本）
 * 只负责渲染Rive内容，不包含状态管理逻辑
 */

"use client";

import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import React, { useEffect, useState, useRef } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";

const BASE_SIZE = 400;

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
  /** 适配模式 */
  fit?: "contain" | "cover";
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
  showControls: _showControls = true,
  fit = "contain",
}) => {
  const [riveUrl, setRiveUrl] = useState<string>("");
  const [scale, setScale] = useState(1);
  const wrapperRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!riveUrl) return;

    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const updateScale = () => {
      const availableHeight = wrapper.clientHeight;
      const newScale = Math.min(1, availableHeight / BASE_SIZE);
      setScale(newScale);
    };

    updateScale();

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(wrapper);
    return () => resizeObserver.disconnect();
  }, [riveUrl]);

  // 使用 Rive hook，添加 Layout 配置
  const { RiveComponent } = useRive({
    src: riveUrl,
    autoplay: autoPlay,
    animations: animationName ? [animationName] : undefined,
    layout: new Layout({
      fit: fit === "cover" ? Fit.Cover : Fit.Contain,
      alignment: Alignment.Center,
    }),
    onLoadError: () => {
      onError?.("Rive动画加载失败");
    },
  });

  if (!riveUrl) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative flex h-[min(400px,calc(90vh-8rem))] w-full items-center justify-center overflow-hidden ${className || ""}`}
    >
      <div
        style={{
          width: BASE_SIZE,
          height: BASE_SIZE,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <RiveComponent className="h-full w-full" />
      </div>
    </div>
  );
};

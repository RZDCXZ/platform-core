/**
 * Rive 缩略图组件
 * 用于在缩略图中渲染 Rive 动画（静态显示，不自动播放）
 */

"use client";

import { useRive } from "@rive-app/react-canvas";
import React, { useEffect, useState } from "react";

/**
 * Rive 缩略图组件属性
 */
export interface RiveThumbnailProps {
  /** 文件源：URL字符串或File对象 */
  fileUrl?: string | File;
}

/**
 * Rive 缩略图组件
 */
export const RiveThumbnail: React.FC<RiveThumbnailProps> = ({ fileUrl }) => {
  const [riveUrl, setRiveUrl] = useState<string>("");

  // 创建和管理 Rive URL
  useEffect(() => {
    if (!fileUrl) return;

    let url: string;
    let shouldCleanup = false;

    try {
      if (typeof fileUrl === "string") {
        url = fileUrl;
      } else {
        url = URL.createObjectURL(fileUrl);
        shouldCleanup = true;
      }

      setRiveUrl(url);
    } catch (error) {
      console.error("Rive文件URL创建失败", error);
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [fileUrl]);

  const { RiveComponent } = useRive({
    src: riveUrl,
    autoplay: false,
    stateMachines: [],
  });

  if (!riveUrl) {
    return null;
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <RiveComponent />
    </div>
  );
};

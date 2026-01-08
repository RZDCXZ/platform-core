/**
 * 图片预览组件（纯渲染版本）
 * 只负责渲染图片内容，不包含状态管理逻辑
 */

"use client";

import React, { useEffect, useState } from "react";

import type { ImagePreviewComponentProps } from "@/components/file-viewer/types/preview";
import { cn } from "@/lib/utils";

/**
 * 纯渲染的图片预览组件
 */
export const ImagePreviewComponent: React.FC<ImagePreviewComponentProps> = ({
  src,
  alt,
  className,
  objectFit = "contain",
  name: _name,
  onError,
}) => {
  const [imageUrl, setImageUrl] = useState<string>("");

  // 创建和管理图片 URL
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

      setImageUrl(url);
    } catch (error) {
      onError?.("图片URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

  const handleImageError = () => {
    onError?.("图片加载失败");
  };

  if (!imageUrl) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- 私有链接是需要转换的，使用 Image 组件会有问题
    <img
      src={imageUrl}
      alt={alt}
      className={cn(
        `object-${objectFit}`,
        "h-auto max-h-[calc(90vh-8rem)] w-auto max-w-full",
        className,
      )}
      onError={handleImageError}
    />
  );
};

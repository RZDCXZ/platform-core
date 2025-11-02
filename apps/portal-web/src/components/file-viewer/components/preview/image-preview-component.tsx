/**
 * 图片预览组件（纯渲染版本）
 * 只负责渲染图片内容，不包含状态管理逻辑
 */

"use client";

import Image from "next/image";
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
  sizes = "90vw",
  name: _name,
  onError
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
    <Image
      src={imageUrl}
      alt={alt}
      width={0}
      height={0}
      sizes={sizes}
      className={cn(
        `object-${objectFit}`,
        "h-auto max-h-[80vh] w-auto max-w-full",
        className
      )}
      onError={handleImageError}
      unoptimized={typeof src !== "string"} // File 对象需要禁用优化
    />
  );
};

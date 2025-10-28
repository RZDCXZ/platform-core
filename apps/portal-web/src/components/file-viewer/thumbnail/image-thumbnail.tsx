"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

/**
 * 图片缩略图组件属性
 */
export interface ImageThumbnailProps extends BaseThumbnailProps {
  /** 图片替代文本 */
  alt: string;
}

/**
 * 图片缩略图组件
 *
 * 处理图片文件的显示，支持 File 对象和 URL 字符串
 * 自动管理 File 对象的 blob URL 创建和清理
 * 使用统一的状态管理和错误处理
 */
export const ImageThumbnail: React.FC<ImageThumbnailProps> = ({
  src,
  alt,
  className,
  objectFit = "cover",
  sizes = "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw",
  type = "image/*",
  name,
  avatarStyle
}) => {
  const { state, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );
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
      setSuccess(); // URL 准备好就设置为成功状态
    } catch (error) {
      setError("图片URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setSuccess, setError]);

  const handleImageError = () => {
    setError("图片加载失败");
  };

  return (
    <BaseThumbnailContainer
      state={state}
      className={className}
      type={type}
      name={name}
      avatarStyle={avatarStyle}
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          className={cn(`object-${objectFit}`, "w-full h-full")}
          sizes={sizes}
          onError={handleImageError}
        />
      )}
    </BaseThumbnailContainer>
  );
};

export default ImageThumbnail;

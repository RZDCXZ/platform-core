"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";
import { cn } from "@/lib/utils";

import { BasePreviewContainer } from "./base-preview-container";

/**
 * 图片预览组件属性
 */
export interface ImagePreviewProps extends BasePreviewProps {
  /** 图片替代文本 */
  alt: string;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 图片大小配置 */
  sizes?: string;
}

/**
 * 图片预览组件
 *
 * 使用 Next.js Image 组件的图片展示组件，支持自适应容器尺寸
 * 使用统一的状态管理和错误处理
 */
export const ImagePreview: React.FC<ImagePreviewProps> = ({
  src,
  alt,
  className,
  objectFit = "contain",
  sizes = "90vw",
  type = "image/*",
  name,
  background = "muted"
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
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
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="加载图片中..."
      errorText="图片加载失败"
    >
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={alt}
          width={0}
          height={0}
          sizes={sizes}
          className={cn(
            `object-${objectFit}`,
            "h-auto max-h-[80vh] w-auto max-w-full"
          )}
          onError={handleImageError}
          unoptimized={typeof src !== "string"} // File 对象需要禁用优化
        />
      )}
    </BasePreviewContainer>
  );
};

"use client";

import Image from "next/image";
import * as pdfjsLib from "pdfjs-dist";
import React, { useState, useEffect, useCallback } from "react";

import "pdfjs-dist/build/pdf.worker.mjs";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

/**
 * PDF缩略图组件属性
 */
export interface PDFThumbnailProps extends BaseThumbnailProps {
  /** 缩略图尺寸比例 */
  scale?: number;
  /** 页面编号（默认为第一页） */
  pageNumber?: number;
}

/**
 * PDF缩略图组件
 *
 * 使用 PDF.js 生成PDF文件指定页面的缩略图预览
 * 使用统一的状态管理和错误处理
 */
export const PDFThumbnail: React.FC<PDFThumbnailProps> = ({
  src,
  className,
  objectFit = "cover",
  sizes = "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw",
  type = "application/pdf",
  name,
  scale = 1.0,
  pageNumber = 1,
  avatarStyle
}) => {
  const { state, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const generatePDFThumbnail = useCallback(async (source: string | File) => {
    let url: string;
    let shouldCleanupUrl = false;

    if (typeof source === "string") {
      url = source;
    } else {
      url = URL.createObjectURL(source);
      shouldCleanupUrl = true;
    }

    try {
      // 加载 PDF 文档
      const loadingTask = pdfjsLib.getDocument(url);
      const pdf = await loadingTask.promise;

      // 获取指定页面
      const page = await pdf.getPage(pageNumber);

      // 设置视口
      const viewport = page.getViewport({ scale });

      // 创建 canvas
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Failed to get canvas context");
      }

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // 渲染 PDF 页面到 canvas
      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      // 转换为图片 URL
      const dataURL = canvas.toDataURL("image/png", 0.8);

      // 清理 blob URL
      if (shouldCleanupUrl) {
        URL.revokeObjectURL(url);
      }

      return dataURL;
    } catch (error) {
      // 清理 blob URL
      if (shouldCleanupUrl) {
        URL.revokeObjectURL(url);
      }
      throw error;
    }
  }, [scale, pageNumber]);

  useEffect(() => {
    let isMounted = true;

    const loadThumbnail = async () => {
      try {
        const thumbnail = await generatePDFThumbnail(src);

        if (isMounted) {
          setThumbnailUrl(thumbnail);
          setSuccess();
        }
      } catch (error) {
        if (isMounted) {
          const errorMessage = error instanceof Error ? error.message : "PDF缩略图生成失败";
          setError(errorMessage);
        }
      }
    };

    loadThumbnail();

    return () => {
      isMounted = false;
    };
  }, [src, generatePDFThumbnail, setSuccess, setError]);

  return (
    <BaseThumbnailContainer
      state={state}
      className={className}
      type={type}
      name={name}
      avatarStyle={avatarStyle}
    >
      {thumbnailUrl && (
        <Image
          src={thumbnailUrl}
          alt="PDF thumbnail"
          fill
          className={cn(`object-${objectFit}`, "w-full h-full")}
          sizes={sizes}
        />
      )}
    </BaseThumbnailContainer>
  );
};

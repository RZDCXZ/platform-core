/**
 * 图片缩略图生成器
 */

import {
  ImageThumbnailOptions,
  ThumbnailResult,
} from "@/lib/file/thumbnail/types";
import { isSvgFile } from "@/lib/file/types";
/**
 * 生成图片缩略图
 * @param source - 图片源：File 对象或 URL 字符串
 * @param options - 缩略图选项
 * @returns Promise<ThumbnailResult>
 */
export async function generateImageThumbnail(
  source: string | File,
  options: ImageThumbnailOptions = {},
): Promise<ThumbnailResult> {
  const {
    quality = 0.8,
    maxWidth = 800,
    maxHeight = 600,
    format = "jpeg",
  } = options;

  try {
    // 创建图片 URL
    let imageUrl: string;
    let shouldCleanupUrl = false;

    if (typeof source === "string") {
      imageUrl = source;
    } else {
      imageUrl = URL.createObjectURL(source);
      shouldCleanupUrl = true;
    }

    // SVG 文件直接返回原始 URL，不通过 canvas 处理
    if (isSvgFile(source)) {
      return { url: imageUrl };
    }

    // 创建图片对象
    const img = new Image();
    img.crossOrigin = "anonymous";

    const thumbnailUrl = await new Promise<string>((resolve, reject) => {
      img.onload = () => {
        try {
          // 计算缩略图尺寸
          const { width, height } = calculateThumbnailSize(
            img.naturalWidth,
            img.naturalHeight,
            maxWidth,
            maxHeight,
          );

          // 创建 canvas
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            throw new Error("Failed to get canvas context");
          }

          canvas.width = width;
          canvas.height = height;

          // 绘制图片
          ctx.drawImage(img, 0, 0, width, height);

          // 转换为 data URL
          const mimeType = format === "png" ? "image/png" : "image/jpeg";
          const dataUrl = canvas.toDataURL(mimeType, quality);

          resolve(dataUrl);
        } catch (error) {
          reject(error);
        } finally {
          // 清理 blob URL
          if (shouldCleanupUrl) {
            URL.revokeObjectURL(imageUrl);
          }
        }
      };

      img.onerror = () => {
        // 清理 blob URL
        if (shouldCleanupUrl) {
          URL.revokeObjectURL(imageUrl);
        }
        reject(new Error("Failed to load image"));
      };

      img.src = imageUrl;
    });

    return { url: thumbnailUrl };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "图片缩略图生成失败";
    return { url: null, error: errorMessage };
  }
}

/**
 * 计算缩略图尺寸（保持比例）
 */
function calculateThumbnailSize(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight;

  let width = originalWidth;
  let height = originalHeight;

  // 如果尺寸超过最大限制，按比例缩放
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }

  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

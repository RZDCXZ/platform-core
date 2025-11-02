/**
 * 视频缩略图生成器
 */

import { VideoThumbnailOptions, ThumbnailResult } from "@/lib/file/thumbnail/types";

/**
 * 生成视频缩略图
 *
 * @param source - 视频源：File 对象或 URL 字符串
 * @param options - 缩略图选项
 * @returns Promise<ThumbnailResult>
 */
export async function generateVideoThumbnail(
  source: string | File,
  options: VideoThumbnailOptions = {}
): Promise<ThumbnailResult> {
  const {
    quality = 0.7,
    maxWidth = 800,
    maxHeight = 600,
    seekTime,
    format = "jpeg"
  } = options;

  try {
    const url = typeof source === "string" ? source : URL.createObjectURL(source);
    const isFileObject = typeof source !== "string";

    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    video.src = url;

    const thumbnailUrl = await new Promise<string>((resolve, reject) => {
      const cleanup = () => {
        // 如果是 File 对象创建的 blob URL，需要清理
        if (isFileObject) {
          URL.revokeObjectURL(url);
        }
      };

      video.onloadeddata = () => {
        // 使用自定义时间点或默认取1秒或1/4处的帧
        const targetTime = seekTime ?? Math.min(1, video.duration / 4);
        video.currentTime = targetTime;
      };

      video.onseeked = () => {
        try {
          // 计算缩略图尺寸
          const { width, height } = calculateThumbnailSize(
            video.videoWidth,
            video.videoHeight,
            maxWidth,
            maxHeight
          );

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            cleanup();
            reject(new Error("Failed to get canvas context"));
            return;
          }

          ctx.drawImage(video, 0, 0, width, height);

          const mimeType = format === "png" ? "image/png" : "image/jpeg";
          const dataURL = canvas.toDataURL(mimeType, quality);

          cleanup();
          resolve(dataURL);
        } catch (error) {
          cleanup();
          reject(error);
        }
      };

      video.onerror = () => {
        cleanup();
        reject(new Error("Failed to load video"));
      };
    });

    return { url: thumbnailUrl };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "视频缩略图生成失败";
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
  maxHeight: number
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
    height: Math.round(height)
  };
}

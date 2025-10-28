"use client";

import Image from "next/image";
import React, { useState, useEffect, useCallback } from "react";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

/**
 * 视频缩略图提取组件属性
 */
export interface VideoThumbnailProps extends BaseThumbnailProps {
  /** 视频帧提取时间点（秒） */
  seekTime?: number;
}

/**
 * 视频缩略图提取组件
 *
 * 从视频文件中提取指定时间点的帧作为缩略图
 * 使用统一的状态管理和错误处理
 */
export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  src,
  className,
  objectFit = "cover",
  sizes = "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw",
  type = "video/mp4",
  name,
  seekTime,
  avatarStyle
}) => {
  const { state, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const extractThumbnail = useCallback(async (source: string | File) => {
    const url = typeof source === "string" ? source : URL.createObjectURL(source);
    const isFileObject = typeof source !== "string";

    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    video.src = url;

    return new Promise<string>((resolve, reject) => {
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
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            cleanup();
            reject(new Error("Failed to get canvas context"));
            return;
          }

          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataURL = canvas.toDataURL("image/jpeg", 0.7);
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
  }, [seekTime]);

  useEffect(() => {
    let isMounted = true;

    const getThumbnail = async () => {
      try {
        const thumbnail = await extractThumbnail(src);
        if (isMounted) {
          setThumbnailUrl(thumbnail);
          setSuccess();
        }
      } catch (error) {
        if (isMounted) {
          const errorMessage = error instanceof Error ? error.message : "视频缩略图生成失败";
          setError(errorMessage);
        }
      }
    };

    getThumbnail();

    return () => {
      isMounted = false;
    };
  }, [src, extractThumbnail, setSuccess, setError]);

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
          alt="Video thumbnail"
          fill
          className={cn(`object-${objectFit}`, "w-full h-full")}
          sizes={sizes}
        />
      )}
    </BaseThumbnailContainer>
  );
};

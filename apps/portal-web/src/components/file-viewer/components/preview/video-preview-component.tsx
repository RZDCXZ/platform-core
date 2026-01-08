/**
 * 视频预览组件（纯渲染版本）
 * 只负责渲染视频内容，不包含状态管理逻辑
 */

"use client";

import Plyr, { type PlyrOptions } from "plyr-react";
import React, { useEffect, useRef, useState, type CSSProperties } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";
import "./media-preview.css";

/**
 * 视频预览组件属性
 */
export interface VideoPreviewComponentProps extends BasePreviewComponentProps {
  /** Plyr 播放器选项 */
  options?: PlyrOptions;
}

/**
 * 纯渲染的视频预览组件
 */
export const VideoPreviewComponent: React.FC<VideoPreviewComponentProps> = ({
  src,
  className,
  name: _name,
  onError,
  options = {},
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [volumeBarWidth, setVolumeBarWidth] = useState<number>(0);
  const [videoUrl, setVideoUrl] = useState<string>("");

  // 创建和管理视频 URL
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

      setVideoUrl(url);
    } catch (error) {
      onError?.("视频URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

  useEffect(() => {
    if (ref.current) {
      const containerWidth = ref.current.getBoundingClientRect().width;
      setVolumeBarWidth(Math.round(containerWidth / 6));
    }
  }, []);

  const defaultOptions: PlyrOptions = {
    controls: [
      "play-large",
      "play",
      "progress",
      "current-time",
      "mute",
      "volume",
      "captions",
      "settings",
      "fullscreen",
    ],
    fullscreen: {
      enabled: true,
      fallback: "force",
    },
    ...options,
  };

  if (!videoUrl) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={
        {
          ...(volumeBarWidth
            ? { "--plyr-volume-max-width": `${volumeBarWidth}px` }
            : {}),
          width: "100%",
          maxWidth: "100%",
          maxHeight: "80vh",
          alignSelf: "flex-start",
        } as CSSProperties
      }
    >
      <Plyr
        source={{
          type: "video",
          sources: [
            {
              src: videoUrl,
            },
          ],
        }}
        options={defaultOptions}
      />
    </div>
  );
};

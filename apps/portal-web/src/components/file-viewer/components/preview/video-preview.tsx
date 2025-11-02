"use client";

import Plyr, { type PlyrOptions } from "plyr-react";
import React, { useEffect, useRef, useState, type CSSProperties } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";

import { BasePreviewContainer } from "./base-preview-container";

/**
 * 视频预览组件属性
 */
export interface VideoPreviewProps extends BasePreviewProps {
  /** Plyr 播放器选项 */
  options?: PlyrOptions;
}

/**
 * 视频预览组件
 *
 * 使用 Plyr 播放器的视频预览组件，支持自适应容器尺寸
 * 使用统一的状态管理和错误处理
 */
export const VideoPreview: React.FC<VideoPreviewProps> = ({
  src,
  className,
  type = "video/mp4",
  name,
  background = "black",
  options = {}
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
  );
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
      setSuccess(); // URL 准备好就设置为成功状态
    } catch (error) {
      setError("视频URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setSuccess, setError]);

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
      "fullscreen"
    ],
    ...options
  };

  return (
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="加载视频中..."
      errorText="视频加载失败"
    >
      {videoUrl && (
        <div
          ref={ref}
          style={
            {
              ...(volumeBarWidth
                ? { "--plyr-volume-max-width": `${volumeBarWidth}px` }
                : {}),
              width: "100%",
              maxWidth: "100%",
              maxHeight: "80vh"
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
      )}
    </BasePreviewContainer>
  );
};

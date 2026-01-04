/**
 * 音频预览组件（纯渲染版本）
 * 只负责渲染音频内容，不包含状态管理逻辑
 */

"use client";

import Plyr, { type PlyrOptions } from "plyr-react";
import React, { useEffect, useState } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";
import "./media-preview.css";

/**
 * 音频预览组件属性
 */
export interface AudioPreviewComponentProps extends BasePreviewComponentProps {
  /** Plyr 播放器选项 */
  options?: PlyrOptions;
}

/**
 * 纯渲染的音频预览组件
 */
export const AudioPreviewComponent: React.FC<AudioPreviewComponentProps> = ({
  src,
  className,
  name: _name,
  onError,
  options = {},
}) => {
  const [audioUrl, setAudioUrl] = useState<string>("");

  // 创建和管理音频 URL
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

      setAudioUrl(url);
    } catch (error) {
      onError?.("音频URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

  const defaultOptions: PlyrOptions = {
    controls: [
      "play-large",
      "play",
      "progress",
      "current-time",
      "mute",
      "volume",
      "settings",
    ],
    ...options,
  };

  if (!audioUrl) {
    return null;
  }

  return (
    <div className={`w-full max-w-md ${className || ""}`}>
      <Plyr
        source={{
          type: "audio",
          sources: [
            {
              src: audioUrl,
            },
          ],
        }}
        options={defaultOptions}
      />
    </div>
  );
};

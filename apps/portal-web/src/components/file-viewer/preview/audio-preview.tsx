"use client";

import Plyr, { type PlyrOptions } from "plyr-react";
import React, { useEffect, useState } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";

import { BasePreviewContainer } from "./base-preview-container";

/**
 * 音频预览组件属性
 */
export interface AudioPreviewProps extends BasePreviewProps {
  /** Plyr 播放器选项 */
  options?: PlyrOptions;
}

/**
 * 音频预览组件
 *
 * 使用 Plyr 播放器的音频预览组件
 * 使用统一的状态管理和错误处理
 */
export const AudioPreview: React.FC<AudioPreviewProps> = ({
  src,
  className,
  type = "audio/mp3",
  name,
  background = "muted",
  options = {}
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
  );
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
      setSuccess(); // URL 准备好就设置为成功状态
    } catch (error) {
      setError("音频URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setSuccess, setError]);

  const defaultOptions: PlyrOptions = {
    controls: [
      "play-large",
      "play",
      "progress",
      "current-time",
      "mute",
      "volume",
      "settings"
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
      loadingText="加载音频中..."
      errorText="音频加载失败"
    >
      {audioUrl && (
        <div className="w-full max-w-md">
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
      )}
    </BasePreviewContainer>
  );
};

"use client";

import React, { useEffect, useMemo } from "react";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

/**
 * 音频缩略图组件属性
 */
export interface AudioThumbnailProps extends BaseThumbnailProps {
  /** 波形条数量 */
  waveformBars?: number;
  /** 模拟分析时间（毫秒） */
  analysisTime?: number;
}

/**
 * 音频波形可视化组件
 *
 * 显示音频文件的波形可视化效果
 * 注意：当前为模拟实现，实际使用时可集成 Web Audio API 进行真实音频分析
 * 使用统一的状态管理和错误处理
 */
export const AudioThumbnail: React.FC<AudioThumbnailProps> = ({
  src,
  className,
  type = "audio/mp3",
  name,
  waveformBars = 12,
  analysisTime = 800,
  avatarStyle
}) => {
  const { state, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );

  // 生成随机波形数据（模拟音频分析结果）
  const waveformData = useMemo(() => {
    return Array.from({ length: waveformBars }, () => Math.random() * 60 + 20);
  }, [waveformBars]);

  useEffect(() => {
    // 模拟音频分析过程
    const timer = setTimeout(() => {
      // 这里可以添加音频加载失败的逻辑
      // 比如检查 src 是否有效等
      if (!src) {
        setError("音频文件不存在");
      } else {
        setSuccess();
      }
    }, analysisTime);

    return () => clearTimeout(timer);
  }, [src, analysisTime, setSuccess, setError]);

  return (
    <BaseThumbnailContainer
      state={state}
      className={className}
      type={type}
      name={name}
      avatarStyle={avatarStyle}
    >
      <div className={cn(
        "w-full h-full flex items-center justify-center p-2",
        "bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30"
      )}>
        <div className="flex items-center justify-center space-x-0.5 w-full h-full">
          {/* 音频波形可视化 */}
          {waveformData.map((height, i) => (
            <div
              key={i}
              className={cn(
                "bg-gradient-to-t from-blue-500 to-purple-500 rounded-sm animate-pulse"
              )}
              style={{
                width: "6%",
                height: `${height}%`,
                animationDelay: `${i * 0.1}s`,
                animationDuration: "2s"
              }}
            />
          ))}
        </div>
      </div>
    </BaseThumbnailContainer>
  );
};

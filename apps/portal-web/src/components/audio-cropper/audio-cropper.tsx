"use client";

import { copyToClipboard } from "@repo/ts-utils/copy";
import { msToParts } from "@repo/ts-utils/time";
import { Play, Pause, Link } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import Hover from "wavesurfer.js/dist/plugins/hover.esm.js";
import Regions, {
  type Region,
} from "wavesurfer.js/dist/plugins/regions.esm.js";

import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { generateFilePreview } from "@/lib/file";
import { cn, cropAudio } from "@/lib/utils";
import "./audio-cropper.css";

export interface AudioCropperProps {
  /** 音频文件链接 */
  url: string;
  /** 开始播放时间（秒） */
  startTime?: number;
  /** 结束播放时间（秒） */
  endTime?: number;
  /** 组件高度 */
  height?: number;
  /** 波形颜色 */
  waveColor?: string;
  /** 进度条颜色 */
  progressColor?: string;
  /** 类名 */
  className?: string;
  /** 当裁剪区域发生变化时的回调 */
  onRegionChange?: (start: number, end: number) => void;
  /** 是否可编辑 */
  editable?: boolean;
  /** 是否显示复制链接按钮 */
  showCopyUrlButton?: boolean;
}

export function AudioCropper({
  url,
  startTime = 0,
  endTime,
  height = 40,
  waveColor = "#d0d0d0",
  progressColor = "hsla(198, 77%, 53%, 1)",
  className,
  onRegionChange,
  editable = true,
  showCopyUrlButton = false,
}: AudioCropperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const cropRegionRef = useRef<Region | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [cropDuration, setCropDuration] = useState(0);
  const croppedAudioUrlRef = useRef<string | null>(null);
  const isProcessingAudioRef = useRef(false);
  const toaster = useToast();

  // 保留三位小数 解决开始播放时间和结束播放时间的边界误差判断问题
  const roundToMs = (v: number) => Math.round(v * 1000) / 1000;

  // 只播放裁剪区间
  const playCropRegion = () => {
    if (wavesurferRef.current && cropRegionRef.current) {
      const ws = wavesurferRef.current;
      const region = cropRegionRef.current;

      // 获取当前时间和区域边界
      const current = roundToMs(ws.getCurrentTime());
      const start = roundToMs(region.start);
      const end = roundToMs(region.end);

      // 如果当前位置在裁剪区域外，则重置到开始位置
      if (current < start || current >= end) {
        ws.seekTo(start / (ws.getDuration() || 1));
      }

      // 添加新的 audioprocess 监听器
      ws.on("audioprocess", (time: number) => {
        const latestEnd = cropRegionRef.current?.end;
        const latestStart = cropRegionRef.current?.start;

        if (typeof latestEnd === "number" && typeof latestStart === "number") {
          const roundedTime = roundToMs(time);
          const roundedEnd = roundToMs(latestEnd);
          const roundedStart = roundToMs(latestStart);

          if (roundedTime >= roundedEnd || roundedTime < roundedStart) {
            ws.pause();
            setIsPlaying(false);
            const targetTime =
              roundedTime >= roundedEnd ? roundedEnd : roundedStart;
            ws.seekTo(targetTime / (ws.getDuration() || 1));
          }
        }
      });

      void ws.play();
    }
  };

  // 初始化 WaveSurfer
  const initWaveSurfer = useCallback(async () => {
    if (!containerRef.current || !url) return;

    try {
      const previewUrl = generateFilePreview(url);
      let audioUrl = previewUrl;

      // 如果是查看模式且有开始和结束时间，则使用裁剪后的音频
      if (!editable && endTime && endTime > startTime) {
        // 检查是否已经有缓存的裁剪后的音频URL
        if (croppedAudioUrlRef.current) {
          audioUrl = croppedAudioUrlRef.current;
        } else if (!isProcessingAudioRef.current) {
          try {
            isProcessingAudioRef.current = true;
            const croppedUrl = await cropAudio(previewUrl, startTime, endTime);
            croppedAudioUrlRef.current = croppedUrl;
            audioUrl = croppedUrl;
          } catch (err) {
            console.error("音频裁剪失败:", err);
            setError("音频裁剪失败");
            setIsLoading(false);
            return;
          } finally {
            isProcessingAudioRef.current = false;
          }
        } else {
          // 如果正在处理音频，则等待
          return;
        }
      }

      const regions = Regions.create();

      const hover = Hover.create({
        lineColor: "#ff0000",
        lineWidth: 2,
        labelBackground: "#555",
        labelColor: "#fff",
        labelSize: "12px",
        formatTimeCallback: (seconds: number) => {
          const minutes = Math.floor(seconds / 60);
          const remainingSeconds = Math.floor(seconds % 60);
          const ms = Math.floor((seconds - Math.floor(seconds)) * 1000);
          return `${minutes}分${remainingSeconds.toString().padStart(2, "0")}秒${ms.toString().padStart(3, "0")}毫秒`;
        },
      });

      const wavesurfer = WaveSurfer.create({
        container: containerRef.current,
        waveColor,
        progressColor,
        height,
        normalize: true,
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        plugins: [regions, hover],
      });

      wavesurferRef.current = wavesurfer;

      wavesurfer.on("loading", () => {
        setIsLoading(true);
      });

      wavesurfer.on("ready", () => {
        setIsLoading(false);
        const duration = roundToMs(wavesurfer.getDuration());

        // 只在编辑模式下显示裁剪区域
        if (editable) {
          const regionStart = roundToMs(startTime);
          const regionEnd = roundToMs(endTime || duration);

          if (regionStart < regionEnd) {
            const region = regions.addRegion({
              start: regionStart,
              end: regionEnd,
              resize: editable,
              drag: editable,
            });

            cropRegionRef.current = region;
            // 设置初始裁剪区域时长
            setCropDuration(roundToMs(regionEnd - regionStart));

            onRegionChange?.(regionStart, regionEnd);
          }
        } else {
          // 查看模式下，显示整个裁剪后音频的时长
          setCropDuration(duration);
        }
      });

      wavesurfer.on("error", (err) => {
        // 忽略 AbortError 错误
        if (err.name === "AbortError") return;
        setError("音频加载失败");
        console.error("WaveSurfer 错误:", err);
        setIsLoading(false);
      });

      wavesurfer.on("play", () => {
        setIsPlaying(true);
      });

      wavesurfer.on("pause", () => {
        setIsPlaying(false);
      });

      // 只在编辑模式下监听区域变化
      if (editable) {
        // 监听区域变化
        regions.on("region-updated", (region) => {
          if (region === cropRegionRef.current) {
            // 区域更新后，确保暂停播放并重置位置到区域开始
            if (wavesurferRef.current?.isPlaying()) {
              wavesurferRef.current.pause();
              setIsPlaying(false);
            }
            const start = roundToMs(region.start);
            wavesurferRef.current?.seekTo(
              start / (wavesurferRef.current.getDuration() || 1),
            );
            // 更新裁剪区域时长
            setCropDuration(roundToMs(region.end - region.start));
            onRegionChange?.(roundToMs(region.start), roundToMs(region.end));
          }
        });

        // 监听区域拖动过程中的变化
        regions.on("region-update", (region) => {
          if (region === cropRegionRef.current) {
            // 实时更新裁剪区域时长
            setCropDuration(roundToMs(region.end - region.start));
          }
        });
      }

      void wavesurfer.load(audioUrl);
    } catch (err) {
      setError(`初始化失败: ${err}`);
      setIsLoading(false);
    }
  }, [
    url,
    startTime,
    endTime,
    height,
    waveColor,
    progressColor,
    onRegionChange,
    editable,
  ]);

  // 播放函数 - 在查看模式下直接播放裁剪后的音频，在编辑模式下播放裁剪区域
  const handlePlay = () => {
    if (!wavesurferRef.current) return;

    if (editable) {
      // 编辑模式：播放裁剪区域
      playCropRegion();
    } else {
      // 查看模式：直接播放
      void wavesurferRef.current.play();
    }
  };

  // 初始化和清理
  useEffect(() => {
    void initWaveSurfer();

    return () => {
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
      }
    };
  }, [initWaveSurfer]);

  const renderTimeLabel = (seconds: number) => {
    const totalMs = Math.floor(seconds * 1000);
    const { min, sec, ms } = msToParts(totalMs);
    const firstLine = `${min}分${sec.padStart(2, "0")}秒${ms.padStart(3, "0")}毫秒`;
    const totalSeconds = Math.floor(seconds);
    const secondLine = `${totalSeconds}秒${ms.padStart(3, "0")}毫秒`;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            {editable ? "剪辑后时长：" : ""}
            {firstLine}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div>{secondLine}</div>
        </TooltipContent>
      </Tooltip>
    );
  };

  return (
    <div className={cn("w-full text-center", className)}>
      <div className="flex w-full items-center">
        <div className="relative min-w-0 flex-1">
          {isLoading ? (
            <Loading />
          ) : error ? (
            <div className="text-sm text-red-500">{error}</div>
          ) : null}
          <div
            ref={containerRef}
            id="waveform"
            className="w-full"
            style={{ minHeight: height }}
          />
          {/* 右下角显示裁剪区域时长 */}
          {!isLoading && !error && (
            <div className="absolute bottom-2.5 right-2 z-10 text-xs">
              {renderTimeLabel(cropDuration)}
            </div>
          )}
          {/* 播放/暂停按钮 */}
          {!isLoading && !error && (
            <Button
              className="mt-2 flex items-center gap-1"
              onClick={() => {
                if (isPlaying) {
                  wavesurferRef.current?.pause();
                } else {
                  handlePlay();
                }
              }}
              disabled={!!error}
              variant="ghost"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
        {/* 复制链接按钮 */}
        {showCopyUrlButton && !isLoading && !error ? (
          <Button
            variant="outline"
            className="ml-4 rounded text-xs"
            onClick={() => {
              copyToClipboard(url);
              toaster.success("音频链接已复制");
            }}
          >
            <Link className="h-4 w-4" />
            复制链接
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Rive 缩略图组件
 * 用于在缩略图中渲染 Rive 动画（静态显示，不自动播放）
 * 完全融合进 FileThumbnail 生态系统，支持统一的状态管理和属性配置
 */

"use client";

import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import { Loader2, AlertTriangle } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";

import { ICON_SIZE_MAP } from "@/components/file-viewer/constants/thumbnail";
import { getObjectFitClass } from "@/components/file-viewer/utils/thumbnail";
import { generateFilePreview, getFileTypeIcon } from "@/lib/file";
import { cn } from "@/lib/utils";

/**
 * Rive 缩略图状态
 */
interface RiveState {
  /** Rive URL */
  url: string;
  /** 是否正在加载 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
}

/**
 * Rive 缩略图组件属性
 */
export interface RiveThumbnailProps {
  /** 文件源：URL字符串或File对象 */
  fileUrl?: string | File;
  /** 图片填充模式 */
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  /** 自定义样式类名 */
  className?: string;
  /** 图标大小（用于错误状态） */
  iconSize?: "sm" | "md" | "lg" | "xl";
  /** 是否显示错误状态 */
  showErrorState?: boolean;
  /** 是否自动播放动画 */
  autoplay?: boolean;
  /** 状态机配置 */
  stateMachines?: string[];
  /** 加载失败时的回调 */
  onError?: (error: string) => void;
  /** 加载成功时的回调 */
  onLoaded?: () => void;
  /** 加载开始时的回调 */
  onLoadStart?: () => void;
  /** 渲染文件名的函数 */
  renderFileName: () => React.ReactNode;
}

/**
 * Rive 缩略图组件
 */
export const RiveThumbnail: React.FC<RiveThumbnailProps> = ({
  fileUrl,
  objectFit = "contain",
  className,
  iconSize = "sm",
  showErrorState = false,
  autoplay = false,
  stateMachines = [],
  onError,
  onLoaded,
  onLoadStart,
  renderFileName,
}) => {
  const [riveState, setRiveState] = useState<RiveState>({
    url: "",
    loading: false,
    error: null,
  });

  // 根据 objectFit 创建 Rive Layout 配置
  const riveLayout = useMemo(() => {
    let fit: Fit;
    switch (objectFit) {
      case "cover":
        fit = Fit.Cover;
        break;
      case "fill":
        fit = Fit.Fill;
        break;
      case "none":
        fit = Fit.None;
        break;
      case "scale-down":
        fit = Fit.ScaleDown;
        break;
      case "contain":
      default:
        fit = Fit.Contain;
        break;
    }

    return new Layout({
      fit,
      alignment: Alignment.Center,
    });
  }, [objectFit]);
  const objectFitClass = getObjectFitClass(objectFit);

  // 创建和管理 Rive URL
  useEffect(() => {
    if (!fileUrl) {
      setRiveState({ url: "", loading: false, error: null });
      return;
    }

    let url: string;
    let shouldCleanup = false;

    setRiveState((prev) => ({ ...prev, loading: true, error: null }));
    onLoadStart?.();

    try {
      if (typeof fileUrl === "string") {
        url = generateFilePreview(fileUrl);
      } else {
        url = URL.createObjectURL(fileUrl);
        shouldCleanup = true;
      }

      setRiveState((prev) => ({ ...prev, url, loading: false }));
    } catch (error) {
      const errorMessage = "Rive文件URL创建失败";
      console.error(errorMessage, error);
      setRiveState({ url: "", loading: false, error: errorMessage });
      onError?.(errorMessage);
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [fileUrl, onError, onLoadStart]);

  // 处理 Rive 组件错误
  const handleRiveError = useCallback(
    (error: unknown) => {
      const errorMessage = (error as Error)?.message || "Rive 动画加载失败";
      setRiveState((prev) => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
      onError?.(errorMessage);
    },
    [onError],
  );

  // 处理 Rive 组件加载完成
  const handleRiveLoaded = useCallback(() => {
    setRiveState((prev) => ({ ...prev, loading: false, error: null }));
    onLoaded?.();
  }, [onLoaded]);

  const { RiveComponent } = useRive({
    src: riveState.url,
    autoplay,
    stateMachines,
    layout: riveLayout,
    onLoad: handleRiveLoaded,
    onLoadError: handleRiveError,
  });

  // 渲染加载状态
  if (riveState.loading) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center",
          className,
        )}
      >
        <Loader2
          className={cn(
            ICON_SIZE_MAP[iconSize],
            "text-muted-foreground animate-spin",
          )}
        />
      </div>
    );
  }

  // 渲染错误状态
  if (riveState.error && showErrorState) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 p-2">
        <div title={riveState.error || "缩略图生成失败"}>
          <AlertTriangle
            className={cn(ICON_SIZE_MAP[iconSize], "text-orange-500")}
          />
        </div>
        {renderFileName()}
      </div>
    );
  }

  // 如果没有 URL 或有错误但不显示错误状态，返回 icon
  if (!riveState.url || riveState.error) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 p-2">
        <div>
          {getFileTypeIcon(
            "application/rive",
            cn(ICON_SIZE_MAP[iconSize], "text-muted-foreground"),
          )}
        </div>
        {renderFileName()}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center",
        className,
      )}
    >
      <div className={cn("h-full w-full", objectFitClass)}>
        <RiveComponent />
      </div>
    </div>
  );
};

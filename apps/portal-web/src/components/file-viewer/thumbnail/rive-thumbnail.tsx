/**
 * Rive 缩略图组件
 *
 * 使用 @rive-app/react-canvas 加载和显示 Rive 动画文件
 * 支持自动播放和自适应布局
 *
 * 技术特性:
 * - 直接支持 File 对象通过 buffer 参数传递，避免 blob URL 创建
 * - 支持 string URL 通过 src 参数
 * - 优化的资源管理和性能
 * - 使用统一的状态管理和错误处理
 */

import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import React, { useMemo, useEffect, useState } from "react";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

export interface RiveThumbnailProps extends BaseThumbnailProps {
  /** 布局方式（默认为 Fit.Cover） */
  fit?: Fit;
  /** 对齐方式（默认为 Alignment.Center） */
  alignment?: Alignment;
  /** 是否自动播放 */
  autoplay?: boolean;
}

/**
 * Rive 缩略图组件
 */
export const RiveThumbnail: React.FC<RiveThumbnailProps> = ({
  src,
  className = "w-full h-full",
  type = "application/rive",
  name,
  fit = Fit.Cover,
  alignment = Alignment.Center,
  autoplay = false,
  avatarStyle
}) => {
  const { state, setLoading, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  // 处理 File 对象转换为 ArrayBuffer，或保持 string URL
  useEffect(() => {
    setLoading();

    if (typeof src === "string") {
      setUrl(src);
      setBuffer(null);
      // 对于 URL，我们假设它是有效的，实际验证会在 Rive 组件中进行
      setSuccess();
    } else {
      // File 对象转换为 ArrayBuffer
      const reader = new FileReader();

      reader.onload = (event) => {
        const result = event.target?.result;
        if (result instanceof ArrayBuffer) {
          setBuffer(result);
          setUrl(null);
          setSuccess();
        } else {
          setError("文件读取失败");
        }
      };

      reader.onerror = () => {
        setError("文件读取出错");
      };

      reader.readAsArrayBuffer(src);

      return () => {
        reader.abort();
      };
    }
  }, [src, setLoading, setSuccess, setError]);

  // 判断是否有有效的 Rive 数据
  const hasValidRiveData = (buffer && buffer.byteLength > 0) || (url && url.trim() !== "");

  // 根据数据类型构建 useRive 参数
  const riveParams = useMemo(() => {
    const baseParams = {
      layout: new Layout({
        fit,
        alignment,
      }),
      autoplay: false, // 默认不自动播放，避免在无效数据时出现问题
    };

    if (buffer && buffer.byteLength > 0) {
      return { ...baseParams, buffer, autoplay };
    } else if (url && url.trim() !== "") {
      return { ...baseParams, src: url, autoplay };
    }

    // 当没有有效数据时，使用一个不存在的 src
    // 这会让 useRive 返回一个空的 RiveComponent，不会抛出错误
    return {
      ...baseParams,
      src: "", // 空字符串会被 Rive 安全地处理
    };
  }, [buffer, url, autoplay, fit, alignment]);

  // 始终调用 useRive Hook（符合 React Hooks 规则）
  let RiveComponent = null;
  let riveError = false;

  try {
    const riveResult = useRive(riveParams);
    RiveComponent = riveResult.RiveComponent;
  } catch (err) {
    console.warn("Rive 组件初始化失败:", err);
    riveError = true;
  }

  // 处理 Rive 加载错误
  useEffect(() => {
    if (riveError) {
      setError("Rive 动画加载失败");
    }
  }, [riveError, setError]);

  return (
    <BaseThumbnailContainer
      state={riveError ? ThumbnailState.ERROR : state}
      className={className}
      type={type}
      name={name}
      avatarStyle={avatarStyle}
    >
      {hasValidRiveData &&
       RiveComponent &&
       state === ThumbnailState.SUCCESS &&
       !riveError && (
        <RiveComponent />
      )}
    </BaseThumbnailContainer>
  );
};

export default RiveThumbnail;

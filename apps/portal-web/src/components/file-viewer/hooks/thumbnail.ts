/**
 * 文件缩略图相关 hooks
 */

import { Eye } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { DEFAULT_THUMBNAIL_OPTIONS } from "@/components/file-viewer/constants/thumbnail";
import type {
  ThumbnailState,
  DisplayContent,
  CustomButtonConfig,
  FileThumbnailProps,
} from "@/components/file-viewer/types/thumbnail";
import { generateFilePreview, isRiveType } from "@/lib/file";
import { generateThumbnail } from "@/lib/file/thumbnail";

/**
 * 缩略图生成 hook
 */
export const useThumbnailGeneration = ({
  fileUrl,
  enableThumbnail,
  thumbnailOptions = DEFAULT_THUMBNAIL_OPTIONS,
  onThumbnailError,
  onThumbnailGenerated,
}: Pick<
  FileThumbnailProps,
  | "fileUrl"
  | "enableThumbnail"
  | "thumbnailOptions"
  | "onThumbnailError"
  | "onThumbnailGenerated"
>) => {
  const [thumbnailState, setThumbnailState] = useState<ThumbnailState>({
    url: null,
    loading: false,
    error: null,
  });

  const getFileSource = useCallback(() => {
    if (!fileUrl) {
      return null;
    }
    if (fileUrl instanceof File) {
      return fileUrl;
    }
    return generateFilePreview(fileUrl);
  }, [fileUrl]);

  const generateFileThumbnail = useCallback(async () => {
    const source = getFileSource();
    if (!source || !enableThumbnail) return;

    setThumbnailState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const result = await generateThumbnail(source, thumbnailOptions);

      if (result.error) {
        setThumbnailState({
          url: null,
          loading: false,
          error: result.error,
        });
        onThumbnailError?.(result.error);
      } else if (result.url) {
        setThumbnailState({
          url: result.url,
          loading: false,
          error: null,
        });
        onThumbnailGenerated?.(result.url);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "缩略图生成失败";
      setThumbnailState({
        url: null,
        loading: false,
        error: errorMessage,
      });
      onThumbnailError?.(errorMessage);
    }
  }, [
    getFileSource,
    enableThumbnail,
    thumbnailOptions,
    onThumbnailError,
    onThumbnailGenerated,
  ]);

  useEffect(() => {
    const source = getFileSource();
    if (source && enableThumbnail) {
      generateFileThumbnail();
    } else {
      setThumbnailState({ url: null, loading: false, error: null });
    }
  }, [generateFileThumbnail, enableThumbnail, getFileSource]);

  return {
    thumbnailState,
    generateFileThumbnail,
  };
};

/**
 * 预览功能 hook
 */
export const usePreview = ({
  enablePreview,
  fileUrl,
  previewTitle,
  onPreviewOpen,
  onPreviewClose,
}: Pick<
  FileThumbnailProps,
  | "enablePreview"
  | "fileUrl"
  | "previewTitle"
  | "onPreviewOpen"
  | "onPreviewClose"
>) => {
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const canPreview = useCallback(() => {
    return enablePreview && fileUrl;
  }, [enablePreview, fileUrl]);

  const handlePreviewOpen = useCallback(() => {
    setPreviewModalOpen(true);
    onPreviewOpen?.();
  }, [onPreviewOpen]);

  const handlePreviewClose = useCallback(() => {
    setPreviewModalOpen(false);
    onPreviewClose?.();
  }, [onPreviewClose]);

  const previewButton: CustomButtonConfig | null = useMemo(() => {
    if (!canPreview()) return null;

    return {
      key: "preview",
      icon: Eye,
      title: previewTitle || "预览文件",
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        handlePreviewOpen();
      },
    };
  }, [canPreview, previewTitle, handlePreviewOpen]);

  return {
    previewModalOpen,
    previewButton,
    handlePreviewOpen,
    handlePreviewClose,
    canPreview,
  };
};

/**
 * 按钮配置 hook
 */
export const useButtons = ({
  previewButton,
  buttons = [],
}: {
  previewButton: CustomButtonConfig | null;
  buttons?: CustomButtonConfig[];
}) => {
  return useMemo(() => {
    const finalButtons: CustomButtonConfig[] = [];

    // 先添加预览按钮（如果启用）
    if (previewButton) {
      finalButtons.push(previewButton);
    }

    // 再添加自定义按钮
    finalButtons.push(...buttons);

    return finalButtons;
  }, [previewButton, buttons]);
};

/**
 * 显示内容计算 hook
 */
export const useDisplayContent = ({
  name,
  thumbnailState,
  showErrorState,
  fileUrl,
}: {
  name?: string;
  thumbnailState: ThumbnailState;
  showErrorState?: boolean;
  fileUrl?: string | File;
}): DisplayContent => {
  return useMemo(() => {
    // 优先级判断：生成的缩略图 > 加载状态 > 错误状态(如果启用) > Rive 类型 > 默认图标

    if (thumbnailState.url) {
      return {
        type: "image",
        src: thumbnailState.url,
        alt: name || "文件缩略图",
      };
    }

    if (thumbnailState.loading) {
      return { type: "loading" };
    }

    if (thumbnailState.error && showErrorState) {
      return { type: "error" };
    }

    if (fileUrl && isRiveType(fileUrl)) {
      return { type: "rive" };
    }

    return { type: "icon" };
  }, [name, thumbnailState, showErrorState, fileUrl]);
};

/**
 * Rive 配置管理 hook
 */
export const useRiveOptions = ({
  riveOptions,
  onThumbnailError,
}: {
  riveOptions?: FileThumbnailProps["riveOptions"];
  onThumbnailError?: (error: string) => void;
}) => {
  const handleRiveError = useCallback(
    (error: string) => {
      // 将 Rive 错误也通过主要的错误回调传递
      onThumbnailError?.(error);
      riveOptions?.onRiveError?.(error);
    },
    [onThumbnailError, riveOptions],
  );

  const handleRiveLoaded = useCallback(() => {
    riveOptions?.onRiveLoaded?.();
  }, [riveOptions]);

  return useMemo(
    () => ({
      ...riveOptions,
      onRiveError: handleRiveError,
      onRiveLoaded: handleRiveLoaded,
    }),
    [riveOptions, handleRiveError, handleRiveLoaded],
  );
};

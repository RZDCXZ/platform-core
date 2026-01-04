/**
 * 缩略图内容渲染组件
 */

import { Loader2, AlertTriangle } from "lucide-react";
import React from "react";

import { ICON_SIZE_MAP } from "@/components/file-viewer/constants/thumbnail";
import type { DisplayContent } from "@/components/file-viewer/types/thumbnail";
import {
  getNameLimitClass,
  getObjectFitClass,
} from "@/components/file-viewer/utils/thumbnail";
import { getFileTypeIcon } from "@/lib/file";
import { cn } from "@/lib/utils";

import { RiveThumbnail } from "./rive-thumbnail";

interface ThumbnailContentProps {
  displayContent: DisplayContent;
  objectFit?: string;
  iconSize?: "sm" | "md" | "lg" | "xl";
  showFileName?: "hover" | "container" | "both" | "none";
  name?: string;
  nameLines?: number;
  type?: string;
  fileUrl?: string | File;
  thumbnailError?: string | null;
  showErrorState?: boolean;
  riveOptions?: {
    autoplay?: boolean;
    stateMachines?: string[];
    onRiveError?: (error: string) => void;
    onRiveLoaded?: () => void;
  };
}

export const ThumbnailContent: React.FC<ThumbnailContentProps> = ({
  displayContent,
  objectFit = "cover",
  iconSize = "md",
  showFileName = "none",
  name,
  nameLines = 2,
  type,
  fileUrl,
  thumbnailError,
  riveOptions,
  showErrorState = false,
}) => {
  const nameLimitClass = getNameLimitClass(nameLines);
  const objectFitClass = getObjectFitClass(objectFit);

  // 判断是否应该在容器内显示文件名
  const shouldShowFileName =
    (showFileName === "container" || showFileName === "both") && name;

  const renderFileName = () => {
    if (!shouldShowFileName) return null;

    return (
      <div
        className={cn(
          "text-muted-foreground break-all text-center text-xs leading-tight",
          nameLimitClass,
        )}
        title={name}
      >
        {name}
      </div>
    );
  };

  switch (displayContent.type) {
    case "image":
      return (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- Using img for dynamic content */}
          <img
            src={displayContent.src}
            alt={displayContent.alt}
            className={cn("h-full w-full", objectFitClass)}
          />
        </>
      );

    case "rive":
      return (
        <RiveThumbnail
          fileUrl={fileUrl}
          objectFit={
            objectFit as "contain" | "cover" | "fill" | "none" | "scale-down"
          }
          iconSize={iconSize}
          showErrorState={showErrorState}
          autoplay={riveOptions?.autoplay ?? false}
          stateMachines={riveOptions?.stateMachines ?? []}
          onError={riveOptions?.onRiveError}
          onLoaded={riveOptions?.onRiveLoaded}
          renderFileName={renderFileName}
        />
      );

    case "loading":
      return (
        <div className="flex flex-col items-center justify-center p-2">
          <Loader2
            className={cn(
              ICON_SIZE_MAP[iconSize],
              "text-muted-foreground animate-spin",
            )}
          />
        </div>
      );

    case "error":
      return (
        <div className="flex flex-col items-center justify-center gap-1 p-2">
          <div title={thumbnailError || "缩略图生成失败"}>
            <AlertTriangle
              className={cn(ICON_SIZE_MAP[iconSize], "text-orange-500")}
            />
          </div>
          {renderFileName()}
        </div>
      );

    case "icon":
    default:
      return (
        <div className="flex flex-col items-center justify-center gap-1 p-2">
          <div>
            {getFileTypeIcon(
              type ||
                name ||
                (typeof fileUrl === "string"
                  ? fileUrl
                  : fileUrl instanceof File
                    ? fileUrl.name
                    : ""),
              cn(ICON_SIZE_MAP[iconSize], "text-muted-foreground"),
            )}
          </div>
          {renderFileName()}
        </div>
      );
  }
};

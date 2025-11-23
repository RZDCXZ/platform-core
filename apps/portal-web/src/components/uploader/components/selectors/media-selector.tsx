"use client";

/**
 * 媒体资源选择器
 * 用于从媒体库选择已有文件
 */

import { useUploady } from "@rpldy/uploady";
import { Edit3, Upload } from "lucide-react";
import React from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { useUpload } from "@/components/uploader/hooks/use-upload";
import type { FileInputCallback, MediaSelectorConfig } from "@/components/uploader/types";
import { cn } from "@/lib/utils";

/**
 * 媒体文件信息
 */
export interface MediaFile {
  /** 文件ID */
  id: string;
  /** 文件名 */
  name: string;
  /** 文件URL */
  url: string;
  /** 文件大小 */
  size?: number;
  /** 文件类型 */
  type?: string;
  /** 预览URL */
  previewUrl?: string;
}

/**
 * 预定义尺寸映射
 */
const SIZE_CLASSES = {
  xs: "h-12 w-12",
  sm: "h-16 w-16",
  default: "h-24 w-24",
  lg: "h-32 w-32",
  xl: "h-40 w-40",
} as const;

/**
 * 边框样式映射
 */
const BORDER_STYLE_CLASSES = {
  dashed: "border-2 border-dashed",
  solid: "border-2 border-solid",
  none: "border-0",
} as const;

/**
 * 边框圆角样式映射
 */
const BORDER_RADIUS_CLASSES = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

/**
 * 背景样式映射
 */
export const BACKGROUND_CLASSES = {
  muted: "bg-muted",
  transparent: "bg-transparent",
  white: "bg-white",
  gray: "bg-foreground/10",
} as const;

/**
 * 获取媒体选择器的样式类名
 */
const getMediaSelectorClasses = (
  config: Required<MediaSelectorConfig>,
  avatarStyle: boolean
) => {
  const {
    size,
    width,
    height,
    className,
    borderStyle,
    borderRadius,
    background,
  } = config;

  // 大小样式 - 自定义尺寸优先
  const sizeClasses = width || height
    ? ""
    : SIZE_CLASSES[size];

  // 边框样式
  const borderClasses = BORDER_STYLE_CLASSES[borderStyle];

  // 圆角样式 - 头像模式时使用圆形
  const radiusClasses = avatarStyle
    ? BORDER_RADIUS_CLASSES.full
    : BORDER_RADIUS_CLASSES[borderRadius];

  // 背景样式
  const backgroundClasses = BACKGROUND_CLASSES[background];

  return {
    containerClasses: cn(
      "relative flex flex-col items-center justify-center",
      "bg-background",
      "transition-all duration-200 ease-in-out",
      "border-muted-foreground/25",
      sizeClasses,
      borderClasses,
      radiusClasses,
      backgroundClasses,
      className
    ),
    customStyle: width || height
      ? {
          ...(width && { width }),
          ...(height && { height })
        }
      : undefined,
  };
};

/**
 * 媒体选择器属性
 */
export interface MediaSelectorProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 媒体资源选择器
 */
export const MediaSelector: React.FC<MediaSelectorProps> = ({
  className,
}) => {
  const {
    mediaSelectorConfig,
    showSelector,
    selectorCustomInputs,
    avatarStyle
  } = useLayout();
  const { showFileUpload } = useUploady();
  const { addFileAdvanced } = useUpload();

  // 当前活跃的自定义输入组件
  const [activeCustomInput, setActiveCustomInput] = React.useState<
    string | null
  >(null);

  // 获取样式类名
  const { containerClasses, customStyle } = getMediaSelectorClasses(
    mediaSelectorConfig,
    avatarStyle ?? false
  );

  const handleSelectFile = () => {
    showFileUpload();
  };

  const handleCustomInput = (key: string) => {
    setActiveCustomInput(key);
  };

  // 添加文件的回调
  const handleFilesChange: FileInputCallback = (files) => {
    // 将文件添加到上传组件的 files 列表
    files.forEach((file) => {
      addFileAdvanced(file);
    });
    setActiveCustomInput(null);
  };

  const handleCloseCustomInput = () => {
    setActiveCustomInput(null);
  };

  // 获取当前活跃的自定义输入组件配置
  const activeInputConfig = selectorCustomInputs.find(
    (input) => input.key === activeCustomInput,
  );
  const ActiveCustomComponent = activeInputConfig?.component;

  return (
    <>
      {showSelector && (
        <div
          className={cn(containerClasses, className)}
          style={customStyle}
        >
          {/* 下拉菜单 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Edit3 className="text-muted-foreground h-5 w-5 cursor-pointer" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              {/* 标准文件选择 */}
              <DropdownMenuItem
                onClick={handleSelectFile}
                className="cursor-pointer gap-2"
              >
                <Upload className="h-4 w-4" />
                文件
              </DropdownMenuItem>

              {/* 自定义输入组件菜单项 */}
              {selectorCustomInputs.map((inputConfig) => (
                <DropdownMenuItem
                  key={inputConfig.key}
                  onClick={() => handleCustomInput(inputConfig.key)}
                  className="cursor-pointer gap-2"
                >
                  {inputConfig.icon}
                  {inputConfig.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* 自定义文件输入组件渲染 */}
      {activeCustomInput && ActiveCustomComponent && (
        <ActiveCustomComponent
          onFilesChange={handleFilesChange}
          onClose={handleCloseCustomInput}
          mode="add"
        />
      )}
    </>
  );
};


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
import type { AddFileCallback } from "@/components/uploader/types";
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
    customInputs,
    avatarStyle
  } = useLayout();
  const { className: configClassName } = mediaSelectorConfig;
  const { showFileUpload } = useUploady();
  const { addFile } = useUpload();

  // 当前活跃的自定义输入组件
  const [activeCustomInput, setActiveCustomInput] = React.useState<
    string | null
  >(null);

  const handleSelectFile = () => {
    showFileUpload();
  };

  const handleCustomInput = (key: string) => {
    setActiveCustomInput(key);
  };

  // 添加文件的回调
  const handleAddFiles: AddFileCallback = (files) => {
    // 将文件添加到上传组件的 files 列表
    files.forEach((file) => {
      addFile(file);
    });
    setActiveCustomInput(null);
  };

  const handleCloseCustomInput = () => {
    setActiveCustomInput(null);
  };

  // 获取当前活跃的自定义输入组件配置
  const activeInputConfig = customInputs.find(
    (input) => input.key === activeCustomInput,
  );
  const ActiveCustomComponent = activeInputConfig?.component;

  return (
    <>
      {showSelector && (
        <div
          className={cn(
            // 基础样式
            "relative flex flex-col items-center justify-center",
            "h-24 w-24 border-2 border-dashed",
            "bg-background",
            "transition-all duration-200 ease-in-out",
            // 头像样式：圆形边框
            avatarStyle ? "rounded-full" : "rounded-lg",
            "border-muted-foreground/25",
            configClassName,
            className,
          )}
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
              {customInputs.map((inputConfig) => (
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
          onAddFiles={handleAddFiles}
          onClose={handleCloseCustomInput}
        />
      )}
    </>
  );
};


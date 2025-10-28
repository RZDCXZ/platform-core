"use client";

import { FileText } from "lucide-react";
import React, { useEffect, useState } from "react";

import { useThumbnailState } from "@/components/file-viewer/hooks/use-thumbnail-state";
import { BaseThumbnailProps, ThumbnailState } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

import { BaseThumbnailContainer } from "./base-thumbnail-container";

/**
 * 文本缩略图组件属性
 */
export interface TextThumbnailProps extends BaseThumbnailProps {
  /** 预览行数限制 */
  previewLines?: number;
  /** 每行字符数限制 */
  maxCharsPerLine?: number;
  /** 最大内容长度限制（字节） */
  maxContentLength?: number;
  /** 是否显示语法高亮（基于文件扩展名） */
  showSyntaxHint?: boolean;
}

/**
 * 文本文件缩略图组件
 *
 * 显示文本文件的前几行内容作为缩略图预览
 * 参考 TextPreview 的实现模式，适配缩略图展示需求
 * 使用统一的状态管理和错误处理
 */
export const TextThumbnail: React.FC<TextThumbnailProps> = ({
  src,
  className,
  type = "text/plain",
  name,
  previewLines = 6,
  maxCharsPerLine = 40,
  maxContentLength = 2048, // 2KB 限制，缩略图不需要太多内容
  showSyntaxHint = true,
  avatarStyle
}) => {
  const { state, setSuccess, setError } = useThumbnailState(
    ThumbnailState.LOADING
  );
  const [content, setContent] = useState<string>("");
  const [textUrl, setTextUrl] = useState<string>("");

  // 创建和管理文本 URL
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

      setTextUrl(url);
    } catch (error) {
      setError("文本URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, setError]);

  // 加载文本内容
  useEffect(() => {
    if (!textUrl) return;

    const loadText = async () => {
      try {
        let text: string;

        if (typeof src === "string") {
          const response = await fetch(textUrl);
          if (!response.ok) {
            throw new Error("Failed to fetch text content");
          }
          text = await response.text();
        } else {
          text = await src.text();
        }

        // 限制内容长度
        if (text.length > maxContentLength) {
          text = text.slice(0, maxContentLength);
        }

        setContent(text);
        setSuccess();
      } catch (error) {
        console.error("Error loading text:", error);
        setError("文本加载失败");
      }
    };

    loadText();
  }, [src, textUrl, maxContentLength, setSuccess, setError]);

  // 格式化内容用于缩略图显示
  const formatThumbnailContent = () => {
    if (!content) return "";

    return content
      .split("\n")
      .slice(0, previewLines) // 限制行数
      .map(line => {
        // 限制每行字符数
        if (line.length > maxCharsPerLine) {
          return line.slice(0, maxCharsPerLine - 3) + "...";
        }
        return line;
      })
      .join("\n");
  };

  // 获取语法提示颜色
  const getSyntaxHintColor = () => {
    if (!showSyntaxHint || !name) return "text-gray-600";

    const ext = name.split(".").pop()?.toLowerCase();
    const syntaxColors: Record<string, string> = {
      js: "text-yellow-600",
      ts: "text-blue-600",
      jsx: "text-cyan-600",
      tsx: "text-cyan-600",
      py: "text-green-600",
      java: "text-orange-600",
      cpp: "text-purple-600",
      c: "text-purple-600",
      html: "text-red-600",
      css: "text-pink-600",
      json: "text-amber-600",
      xml: "text-indigo-600",
      md: "text-slate-600",
      txt: "text-gray-600"
    };

    return syntaxColors[ext || "txt"] || "text-gray-600";
  };

  return (
    <BaseThumbnailContainer
      state={state}
      className={className}
      type={type}
      name={name}
      avatarStyle={avatarStyle}
    >
      <div className={cn(
        "w-full h-full flex flex-col p-2",
        "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
      )}>
        {/* 文件类型指示器 */}
        <div className="flex items-center justify-between mb-1">
          <FileText className={cn("w-3 h-3", getSyntaxHintColor())} />
          {name && (
            <div className="text-[8px] text-gray-500 dark:text-gray-400 truncate max-w-[60%]">
              {name.split(".").pop()?.toUpperCase()}
            </div>
          )}
        </div>

        {/* 文本内容预览 */}
        <div className="flex-1 overflow-hidden">
          <pre className={cn(
            "text-[8px] font-mono leading-tight whitespace-pre-wrap",
            "text-gray-700 dark:text-gray-300",
            "h-full overflow-hidden"
          )}>
            {formatThumbnailContent()}
          </pre>
        </div>

        {/* 底部指示器 - 显示是否有更多内容 */}
        {content && content.split("\n").length > previewLines && (
          <div className="flex justify-center mt-1">
            <div className="text-[6px] text-gray-400 dark:text-gray-600">
              •••
            </div>
          </div>
        )}
      </div>
    </BaseThumbnailContainer>
  );
};

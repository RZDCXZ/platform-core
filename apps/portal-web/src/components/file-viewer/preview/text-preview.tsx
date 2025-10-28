"use client";

import React, { useEffect, useState } from "react";

import { usePreviewState } from "@/components/file-viewer/hooks/use-preview-state";
import { BasePreviewProps, PreviewState } from "@/components/file-viewer/types/preview";
import { cn } from "@/lib/utils";

import { BasePreviewContainer } from "./base-preview-container";

/**
 * 文本预览组件属性
 */
export interface TextPreviewProps extends BasePreviewProps {
  /** 是否显示行号 */
  showLineNumbers?: boolean;
  /** 最大内容长度限制 */
  maxContentLength?: number;
}

/**
 * 文本预览组件
 *
 * 简单的文本文件预览，仅显示文本内容
 * 使用统一的状态管理和错误处理
 */
export const TextPreview: React.FC<TextPreviewProps> = ({
  src,
  className,
  type = "text/plain",
  name,
  background = "white",
  showLineNumbers = false,
  maxContentLength = 100000 // 100KB 限制
}) => {
  const { state, setSuccess, setError } = usePreviewState(
    PreviewState.LOADING
  );
  const [content, setContent] = useState<string>("");
  const [isTruncated, setIsTruncated] = useState(false);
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

        // 检查内容长度并截断
        if (text.length > maxContentLength) {
          text = text.slice(0, maxContentLength);
          setIsTruncated(true);
        }

        setContent(text);
        setSuccess();
      } catch (error) {
        console.error("Error loading text:", error);
        setError("文本内容加载失败");
      }
    };

    loadText();
  }, [src, textUrl, maxContentLength, setSuccess, setError]);

  const formatContent = () => {
    if (!showLineNumbers) {
      return content;
    }

    return content
      .split("\n")
      .map((line, index) => `${String(index + 1).padStart(4, " ")} | ${line}`)
      .join("\n");
  };

  return (
    <BasePreviewContainer
      state={state}
      className={className}
      type={type}
      name={name}
      background={background}
      loadingText="加载文本内容中..."
      errorText="文本内容加载失败"
    >
      <div className={cn("w-full max-h-[80vh] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden")}>
        {/* 文件信息栏 */}
        {(name || isTruncated) && (
          <div className="flex items-center justify-between p-3 border-b bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            {name && (
              <div className="text-sm font-medium text-gray-700 dark:text-gray-200">{name}</div>
            )}
            {isTruncated && (
              <div className="text-xs text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20 px-2 py-1 rounded">
                内容已截断
              </div>
            )}
          </div>
        )}

        {/* 文本内容 */}
        <div className="overflow-auto max-h-[70vh]">
          <pre className={cn(
            "p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap",
            "text-gray-800 dark:text-gray-200",
            showLineNumbers ? "text-left" : ""
          )}>
            {formatContent()}
          </pre>
        </div>
      </div>
    </BasePreviewContainer>
  );
};

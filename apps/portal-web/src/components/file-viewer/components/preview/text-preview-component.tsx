/**
 * 文本预览组件（纯渲染版本）
 * 只负责渲染文本内容，不包含状态管理逻辑
 */

"use client";

import React, { useEffect, useState } from "react";

import type { BasePreviewComponentProps } from "@/components/file-viewer/types/preview";
import { cn } from "@/lib/utils";

/**
 * 文本预览组件属性
 */
export interface TextPreviewComponentProps extends BasePreviewComponentProps {
  /** 是否显示行号 */
  showLineNumbers?: boolean;
  /** 最大内容长度限制 */
  maxContentLength?: number;
}

/**
 * 纯渲染的文本预览组件
 */
export const TextPreviewComponent: React.FC<TextPreviewComponentProps> = ({
  src,
  className,
  name,
  onError,
  showLineNumbers = false,
  maxContentLength = 100000, // 100KB 限制
}) => {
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
      onError?.("文本URL创建失败");
    }

    return () => {
      if (shouldCleanup && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [src, onError]);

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
      } catch (error) {
        console.error("Error loading text:", error);
        onError?.("文本内容加载失败");
      }
    };

    loadText();
  }, [src, textUrl, maxContentLength, onError]);

  const formatContent = () => {
    if (!showLineNumbers) {
      return content;
    }

    return content
      .split("\n")
      .map((line, index) => `${String(index + 1).padStart(4, " ")} | ${line}`)
      .join("\n");
  };

  if (!content && !isTruncated) {
    return null;
  }

  return (
    <div
      className={cn(
        "max-h-[80vh] w-full self-start overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
        className,
      )}
    >
      {(name || isTruncated) && (
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
          {name && (
            <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {name}
            </div>
          )}
          {isTruncated && (
            <div className="rounded bg-orange-100 px-2 py-1 text-xs text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
              内容已截断
            </div>
          )}
        </div>
      )}

      <div className="max-h-[70vh] overflow-auto">
        <pre
          className={cn(
            "whitespace-pre-wrap p-4 font-mono text-sm leading-relaxed",
            "text-gray-800 dark:text-gray-200",
            showLineNumbers ? "text-left" : "",
          )}
        >
          {formatContent()}
        </pre>
      </div>
    </div>
  );
};

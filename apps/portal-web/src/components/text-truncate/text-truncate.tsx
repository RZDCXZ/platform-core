"use client";
import React, { useRef, useEffect, useState } from "react";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface TextTruncateProps {
  text: string;
  maxLength?: number;
  suffix?: string;
  className?: string;
  lines?: number; // 超出n行省略并显示tooltip
}

function TextTruncate({
  text,
  maxLength,
  suffix = "...",
  className,
  lines = 2, // 默认超出两行省略并显示tooltip(最多支持6行)
  ...props
}: TextTruncateProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    if (typeof maxLength === "number" && maxLength > 0) return;
    if (!contentRef.current) return;

    const el = contentRef.current;
    // 单行模式检查水平溢出，多行模式检查垂直溢出
    if (lines === 1) {
      setIsTruncated(el.scrollWidth > el.offsetWidth + 1);
    } else {
      setIsTruncated(el.scrollHeight > el.offsetHeight + 1);
    }
  }, [text, maxLength, lines]);

  // 处理 maxLength 模式
  if (typeof maxLength === "number" && maxLength > 0) {
    const isTruncatedByLength = text.length > maxLength;
    const truncated = isTruncatedByLength
      ? text.slice(0, maxLength) + suffix
      : text;

    const content = (
      <div
        className={cn(
          "overflow-hidden text-ellipsis whitespace-nowrap",
          className,
        )}
        {...props}
      >
        {truncated}
      </div>
    );

    return isTruncatedByLength ? (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent className="max-w-[400px] whitespace-normal break-words text-wrap">
          {text}
        </TooltipContent>
      </Tooltip>
    ) : (
      content
    );
  }

  // 处理多行省略模式
  // tailwind是静态解析的，不能使用动态类名，所以需要显式列出常用的 line-clamp 类名，确保它们被包含在最终的 CSS 中
  const getLineClampClass = () => {
    if (lines === 1) return "overflow-hidden text-ellipsis whitespace-nowrap";
    if (lines === 2) return "line-clamp-2 whitespace-normal break-words";
    if (lines === 3) return "line-clamp-3 whitespace-normal break-words";
    if (lines === 4) return "line-clamp-4 whitespace-normal break-words";
    if (lines === 5) return "line-clamp-5 whitespace-normal break-words";
    if (lines === 6) return "line-clamp-6 whitespace-normal break-words";
  };

  const content = (
    <div
      ref={contentRef}
      className={cn(getLineClampClass(), "text-sm", className)}
      {...props}
    >
      {text}
    </div>
  );

  return isTruncated ? (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent className="max-w-[400px] whitespace-normal break-words text-wrap">
        {text}
      </TooltipContent>
    </Tooltip>
  ) : (
    content
  );
}

TextTruncate.displayName = "TextTruncate";

export default TextTruncate;

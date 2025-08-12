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
  lines = 2, // 默认超出两行省略并显示tooltip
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
        <TooltipContent className="max-w-[400px] whitespace-normal break-words">
          {text}
        </TooltipContent>
      </Tooltip>
    ) : (
      content
    );
  }

  // 处理多行省略模式
  const content = (
    <div
      ref={contentRef}
      className={cn(
        lines === 1
          ? "overflow-hidden text-ellipsis whitespace-nowrap"
          : `line-clamp-${lines} whitespace-normal break-words`,
        "text-sm",
        className,
      )}
      {...props}
    >
      {text}
    </div>
  );

  return isTruncated ? (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent className="max-w-[400px] whitespace-normal break-words">
        {text}
      </TooltipContent>
    </Tooltip>
  ) : (
    content
  );
}

TextTruncate.displayName = "TextTruncate";

export default TextTruncate;

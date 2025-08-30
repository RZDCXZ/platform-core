"use client";

import { MarkdownPreviewer } from "@/components/markdown-editor";
import { cn } from "@/lib/utils";

interface ContentRendererProps {
  content?: string;
  html?: string;
  markdown?: string;
  className?: string;
  truncate?: boolean; // 是否开启truncate模式
}

export function ContentRenderer({
  content,
  html,
  markdown,
  className,
  truncate = true,
}: ContentRendererProps) {
  if (html) {
    // 如果是truncate模式，超出省略
    if (truncate) {
      return <div className={cn(className, "truncate")}>{html}</div>;
    }
    return (
      <div
        className={cn("whitespace-pre-line", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  if (markdown) {
    // 如果是truncate模式，只有多行时才显示省略号
    if (truncate) {
      const lines = markdown.split("\n");
      const firstLine = lines[0];
      // 过滤掉空行，只计算有实际内容的行
      const nonEmptyLines = lines.filter((line) => line.trim() !== "");
      const hasMultipleLines = nonEmptyLines.length > 1;

      return (
        <div className={className}>
          <div>
            <MarkdownPreviewer className="text-sm" content={firstLine} />
          </div>
          {/* 省略号显示在第二行 */}
          {hasMultipleLines && <div className="text-xs">......</div>}
        </div>
      );
    }
    return (
      <div>
        <MarkdownPreviewer
          className={cn("text-sm", className)}
          content={markdown}
        />
      </div>
    );
  }

  if (content) {
    if (truncate) {
      return <div className={cn("truncate text-sm", className)}>{content}</div>;
    }
    return (
      <div className={cn("whitespace-pre-line text-sm", className)}>
        {content}
      </div>
    );
  }

  return <div className={className}>-</div>;
}

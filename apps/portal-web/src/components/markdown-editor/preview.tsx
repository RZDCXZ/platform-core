"use client";

import { preprocessTableLinks } from "@repo/ts-utils/markdown";
import { MDXRemote } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import React, { useEffect, useState, useCallback } from "react";
import rehypePrism from "rehype-prism-plus";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

import type { MDXRemoteSerializeResult } from "next-mdx-remote";

import "./preview.css";

export interface MarkdownPreviewerProps {
  className?: string;
  content: string;
}

const mdxOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [rehypeRaw, rehypePrism],
};

export function MarkdownPreviewer({
  content,
  className,
}: MarkdownPreviewerProps) {
  const [mdxSource, setMdxSource] = useState<MDXRemoteSerializeResult | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);

  const serializeContent = useCallback(async (mdxContent: string) => {
    if (!mdxContent.trim()) {
      setMdxSource(null);
      return;
    }

    setIsLoading(true);
    try {
      // 预处理表格中的 URL 链接
      const processedContent = preprocessTableLinks(mdxContent);
      const serialized = await serialize(processedContent, { mdxOptions });
      setMdxSource(serialized);
    } catch (error) {
      console.error("Error serializing markdown:", error);
      setMdxSource(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    serializeContent(content);
  }, [content, serializeContent]);

  // 显示加载状态或原始内容作为降级
  if (isLoading || !mdxSource) {
    return (
      <article
        className={cn(
          "prose prose-slate dark:prose-invert max-w-none",
          className,
        )}
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
          {content}
        </pre>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "prose max-w-none",
        className,
      )}
    >
      <MDXRemote {...mdxSource} />
    </article>
  );
}

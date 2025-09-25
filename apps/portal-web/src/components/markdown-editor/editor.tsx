"use client";

import { type MDXEditorMethods } from "@mdxeditor/editor";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { debounce } from "lodash";
import dynamic from "next/dynamic";
import React, { useEffect, useMemo } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import "@mdxeditor/editor/style.css";
import "./editor.css";

const InitializedMDXEditor = dynamic(() => import("./initialized-mdx-editor"), {
  ssr: false,
});

export interface MarkdownEditorProps {
  height?: string | number;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  uploadDir?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  showToolbar?: boolean;
}

export const MarkdownEditor = ({
  height,
  placeholder = "请输入 Markdown 内容",
  value,
  defaultValue,
  uploadDir,
  onValueChange,
  className,
  showToolbar,
}: MarkdownEditorProps) => {
  const editorRef = React.useRef<MDXEditorMethods>(null);

  const imageUploadHandler = async (image: File) => {
    let loadingToast;
    try {
      loadingToast = toast.loading("上传中...", {
        description: "正在上传图片，请稍候",
        dismissible: false,
      });

      const formData = new FormData();
      formData.append("image", image);
      formData.append("dir", uploadDir || uploadPaths.portal.markdown);

      const response = await fetch("/oss/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "上传图片失败");
      }
      const data = await response.json();
      toast.dismiss(loadingToast);
      return data.url;
    } catch (error) {
      console.error("图片上传失败:", error);
      toast?.dismiss(loadingToast);
      toast.error("上传失败", {
        description: error instanceof Error ? error.message : "图片上传失败",
      });
    }
  };

  // 创建防抖函数
  const debouncedOnChange = useMemo(
    () =>
      debounce((markdown: string) => {
        onValueChange?.(markdown);
      }, 300), // 300ms 延迟
    [onValueChange],
  );

  useEffect(() => {
    if (value !== undefined && editorRef.current) {
      editorRef.current.setMarkdown(value);
    }
  }, [value]);

  // 在组件卸载时取消待执行的防抖函数
  useEffect(() => {
    return () => {
      debouncedOnChange.cancel();
    };
  }, [debouncedOnChange]);

  return (
    <div
      className={cn(
        "rounded-sm border border-gray-200",
        height && "overflow-y-auto",
        className,
      )}
      style={{ height: height }}
    >
      <InitializedMDXEditor
        showToolbar={showToolbar}
        editorRef={editorRef}
        markdown={defaultValue || ""}
        placeholder={placeholder}
        onChange={debouncedOnChange}
        imageUploadHandler={imageUploadHandler}
      />
    </div>
  );
};

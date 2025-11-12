"use client";

/**
 * URL 输入组件
 * 用于通过 URL 添加文件的通用组件
 */

import React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomFileInputProps } from "@/components/uploader/types";
import { getFileNameFromUrl } from "@/lib/file";

/**
 * URL 输入组件
 */
/**
 * 校验 URL 格式是否有效
 * @param url 待校验的 URL
 * @returns 校验结果对象，包含是否有效和错误消息
 */
const validateUrl = (url: string): { isValid: boolean; error?: string } => {
  if (!url.trim()) {
    return { isValid: false, error: "请输入文件 URL" };
  }

  try {
    const urlObj = new URL(url.trim());

    // 检查协议是否为 http 或 https
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return { isValid: false, error: "URL 必须使用 http 或 https 协议" };
    }

    // 检查是否有主机名
    if (!urlObj.hostname) {
      return { isValid: false, error: "URL 格式无效，缺少主机名" };
    }

    return { isValid: true };
  } catch (error) {
    return { isValid: false, error: "URL 格式无效" };
  }
};

export const UrlInput: React.FC<CustomFileInputProps> = ({
  onFilesChange,
  currentFile,
  onClose,
  mode,
}) => {
  // 如果是编辑模式，使用当前文件的信息作为初始值
  const [url, setUrl] = React.useState(currentFile?.url || "");
  const [name, setName] = React.useState(currentFile?.name || "");
  const [isLoading, setIsLoading] = React.useState(false);
  const [urlError, setUrlError] = React.useState<string>("");

  // 判断是否为编辑模式
  const isReplaceMode = mode === "update";

  const handleSubmit = async () => {
    // 校验 URL 格式
    const validation = validateUrl(url);
    if (!validation.isValid) {
      setUrlError(validation.error || "URL 格式无效");
      return;
    }

    // 清除之前的错误
    setUrlError("");
    setIsLoading(true);

    try {
      // 如果没有提供名称，从 URL 中提取
      const fileName = name.trim() || getFileNameFromUrl(url.trim());

      // 根据模式来添加或替换文件
      onFilesChange([
        {
          url: url.trim(),
          name: fileName,
        },
      ]);

      onClose();
    } catch (error) {
      console.error("添加 URL 文件失败:", error);
      setUrlError("添加文件失败，请检查 URL 是否正确");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);

    // 实时校验 URL 格式
    if (value.trim()) {
      const validation = validateUrl(value);
      if (!validation.isValid) {
        setUrlError(validation.error || "URL 格式无效");
      } else {
        setUrlError("");
      }
    } else {
      setUrlError("");
    }

    // 如果名称为空且 URL 有效，自动从 URL 提取文件名
    if (!name.trim() && value.trim()) {
      const validation = validateUrl(value);
      if (validation.isValid) {
        const extractedName = getFileNameFromUrl(value.trim());
        if (extractedName) {
          setName(extractedName);
        }
      }
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isReplaceMode ? "编辑文件信息" : "添加 URL 文件"}</DialogTitle>
          <DialogDescription>
            {isReplaceMode
              ? "修改文件的 URL 地址和名称"
              : "输入文件的 URL 地址，系统将自动添加到上传列表"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-url">文件 URL</Label>
            <Input
              id="file-url"
              type="url"
              placeholder="https://example.com/file.jpg"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              className={urlError ? "border-red-500" : ""}
            />
            {urlError && (
              <p className="text-sm text-red-500">{urlError}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="file-name">文件名称（可选）</Label>
            <Input
              id="file-name"
              placeholder="自定义文件名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!url.trim() || !!urlError || isLoading}
          >
            {isLoading ? "添加中..." : "确认"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

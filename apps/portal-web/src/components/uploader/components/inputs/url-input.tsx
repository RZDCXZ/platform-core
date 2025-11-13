"use client";

/**
 * URL 输入组件
 * 用于通过 URL 添加文件的通用组件
 */

import React from "react";
import { z } from "zod";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import type { CustomFileInputProps } from "@/components/uploader/types";
import { getFileNameFromUrl } from "@/lib/file";

/**
 * URL 输入表单 schema
 */
const urlInputSchema = z.object({
  url: z
    .string()
    .min(1, "请输入文件 URL")
    .url("URL 格式无效")
    .refine(
      (url) => {
        try {
          const urlObj = new URL(url);
          return ["http:", "https:"].includes(urlObj.protocol);
        } catch {
          return false;
        }
      },
      { message: "URL 必须使用 http 或 https 协议" }
    ),
  name: z.string().optional(),
});

export const UrlInput: React.FC<CustomFileInputProps> = ({
  onFilesChange,
  currentFile,
  onClose,
  mode,
}) => {
  // 判断是否为编辑模式
  const isUpdateMode = mode === "update";

  // 使用 formDialog hook 管理表单状态
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: urlInputSchema,
    defaultValues: {
      url: currentFile?.url || "",
      name: currentFile?.name || "",
    },
    deps: [currentFile?.id], // 当文件变化时重置表单
    async onSubmit(data, { close }) {
      try {
        // 如果没有提供名称，从 URL 中提取
        const fileName = data.name?.trim() || getFileNameFromUrl(data.url.trim());

        // 添加文件
        onFilesChange([
          {
            url: data.url.trim(),
            name: fileName,
          },
        ]);
        close();
        onClose();
      } catch (error) {
        console.error("处理 URL 文件失败:", error);
      }
    },
  });

  // 监听 URL 变化，自动提取文件名
  const urlValue = form.watch("url");
  const nameValue = form.watch("name");

  React.useEffect(() => {
    // 如果名称为空且 URL 有效，自动从 URL 提取文件名
    if (!nameValue?.trim() && urlValue?.trim()) {
      try {
        // 简单的 URL 格式检查
        new URL(urlValue.trim());
        const extractedName = getFileNameFromUrl(urlValue.trim());
        if (extractedName) {
          form.setValue("name", extractedName);
        }
      } catch {
        // URL 格式无效，不处理
      }
    }
  }, [urlValue, nameValue, form]);

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <FormDialog
      title={isUpdateMode ? "编辑文件信息" : "添加 URL 文件"}
      open
      onOpenChange={handleClose}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
      buttonText={{
        submit: isUpdateMode ? "更新" : "添加",
        cancel: "取消",
      }}
    >
      <FormInput
        name="url"
        label="文件 URL"
        control={form.control}
        placeholder="https://example.com/file.jpg"
        type="url"
      />

      <FormInput
        name="name"
        label="文件名称（可选）"
        control={form.control}
        placeholder="自定义文件名称"
      />
    </FormDialog>
  );
};

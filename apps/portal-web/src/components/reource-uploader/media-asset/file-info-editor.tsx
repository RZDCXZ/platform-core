"use client";

import { z } from "zod";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import type { CustomFileInputProps } from "@/components/uploader";

const fileInfoEditSchema = z.object({
  mimeType: z.string().optional(),
  settings: z.string().optional(),
});

/**
 * 文件信息编辑器组件
 * 用于编辑已上传文件的基本信息
 */
export const FileInfoEditor: React.FC<CustomFileInputProps> = ({
  onFilesChange,
  currentFile,
  onClose,
  mode,
}) => {
  // 使用 formDialog hook 管理表单状态
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: fileInfoEditSchema,
    defaultValues: {
      mimeType: currentFile?.type || "",
      settings: (currentFile?.metadata?.settings as string) || "",
    },
    deps: [currentFile?.id], // 当文件变化时重置表单
    async onSubmit(data, { close }) {
      try {
        if (!currentFile) return;

        // 构造更新后的文件信息
        const updatedFile = {
          url: currentFile.url || "",
          type: data.mimeType || currentFile.type,
          metadata: {
            settings: data.settings || currentFile.metadata?.settings,
          },
        };

        // 通过回调更新文件信息
        onFilesChange([updatedFile]);
        close();
        onClose();
      } catch (error) {
        console.error("更新文件信息失败:", error);
      }
    },
  });

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // 只在更新模式下显示（编辑现有文件）
  if (mode !== "update" || !currentFile) {
    return null;
  }

  return (
    <FormDialog
      title="编辑文件信息"
      open
      onOpenChange={handleClose}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        control={form.control}
        name="mimeType"
        placeholder="请输入文件类型"
        label="文件类型"
      />

      <FormInput
        control={form.control}
        name="settings"
        placeholder="请输入配置信息"
        label="配置信息"
        classNames={{
          input: "font-mono",
        }}
      />
    </FormDialog>
  );
};

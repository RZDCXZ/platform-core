"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createPresetPromptAction } from "./action";
import {
  createPresetPromptSchema,
  CreatePresetPromptSchemaType,
} from "./schema";

interface CreatePresetPromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePresetPromptModal({
  open,
  onOpenChange,
}: CreatePresetPromptProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createPresetPromptSchema,
    defaultValues: {
      title: "",
    },
    async onSubmit(
      data: CreatePresetPromptSchemaType,
      { toast, close, setError },
    ) {
      const response = await callActionWithIntercept(
        () => createPresetPromptAction(data),
        { toast },
      );

      // 如果返回 null，说明已经被拦截处理了（权限错误或404）
      if (!response) return;

      // 处理成功
      if (response.success) {
        toast.success("预设提示词创建成功");
        close();
        onOpenChange(false);
        return;
      }

      // 处理字段级错误
      if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreatePresetPromptSchemaType, {
            message: value,
          });
        });
        return;
      }

      // 处理其他错误
      toast.error(response.message || "预设提示词创建失败");
    },
  });

  return (
    <FormDialog
      title="新增预设提示词"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="提示词标题"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
    </FormDialog>
  );
}

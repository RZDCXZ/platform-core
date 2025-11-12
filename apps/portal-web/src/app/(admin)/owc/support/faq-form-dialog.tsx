"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { supportFormSchema, SupportFormSchemaType } from "./schema";

interface FaqFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (title: string) => Promise<boolean>;
  defaultValue?: string;
}

export function FaqFormDialog({
  open,
  onOpenChange,
  onConfirm,
  defaultValue = "",
}: FaqFormDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: supportFormSchema,
    defaultValues: {
      title: defaultValue,
    },
    deps: [defaultValue], // 当 defaultValue 变化时自动重置
    async onSubmit(
      data: SupportFormSchemaType,
      { toast, close }
    ) {
      const success = await onConfirm(data.title);
      if (success) {
        toast.success("创建分类成功");
        close();
        onOpenChange(false);
      }
      // 错误已在 onConfirm 中处理
    },
  });

  return (
    <FormDialog
      title="分类命名"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="分类名"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

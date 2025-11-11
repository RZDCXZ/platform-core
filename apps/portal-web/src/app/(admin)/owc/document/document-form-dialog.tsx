"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { documentFormSchema, type DocumentFormSchemaType } from "./schema";

interface DocumentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (name: string) => Promise<boolean>;
  defaultValue?: string;
}

export function DocumentFormDialog({
  open,
  onOpenChange,
  onConfirm,
  defaultValue = "",
}: DocumentFormDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: documentFormSchema,
    defaultValues: {
      name: defaultValue,
    },
    deps: [defaultValue], // 当 defaultValue 变化时自动重置
    async onSubmit(
      data: DocumentFormSchemaType,
      { toast, close }
    ) {
      const success = await onConfirm(data.name);
      if (success) {
        toast.success("创建文档成功");
        close();
        onOpenChange(false);
      }
      // 错误已在 onConfirm 中处理
    },
  });

  return (
    <FormDialog
      title="文档命名"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="文档名"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

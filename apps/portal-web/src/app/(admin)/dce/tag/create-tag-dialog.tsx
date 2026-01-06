"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createTagAction } from "./action";
import { createTagSchema, type CreateTagSchemaType } from "./schema";

interface CreateTagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTagDialog({
  open,
  onOpenChange,
}: CreateTagDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createTagSchema,
    defaultValues: {
      name: "",
      color: "#8c8c8c",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () => createTagAction(data),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("标签创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateTagSchemaType, {
            message: value as string,
          });
        });
        return;
      }
      toast.error(result.message || "创建失败");
    },
  });

  return (
    <FormDialog
      title="新增标签"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="标签名"
        placeholder="请输入"
        name="name"
        control={form.control}
        allowClear
      />
    </FormDialog>
  );
}

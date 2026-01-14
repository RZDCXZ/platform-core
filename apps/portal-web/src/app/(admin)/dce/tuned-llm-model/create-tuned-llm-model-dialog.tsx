"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createTunedLlmModelAction } from "./action";
import {
  createTunedLlmModelSchema,
  type CreateTunedLlmModelSchemaType,
} from "./schema";

interface CreateTunedLlmModelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTunedLlmModelDialog({
  open,
  onOpenChange,
}: CreateTunedLlmModelDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createTunedLlmModelSchema,
    defaultValues: {
      name: "",
      key: "",
      llm: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () =>
          createTunedLlmModelAction({
            name: data.name,
            key: data.key,
            llm: data.llm,
            driver: "",
            parameter: "",
            secrets: "",
          }),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("预训练大模型创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateTunedLlmModelSchemaType, {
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
      title="新增预训练大模型"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="预训练大模型名"
        placeholder="请输入"
        name="name"
        control={form.control}
        allowClear
      />
      <FormInput
        label="预训练大模型 KEY"
        placeholder="请输入"
        name="key"
        control={form.control}
        allowClear
      />
      <FormInput
        label="大模型"
        placeholder="请输入"
        name="llm"
        control={form.control}
        allowClear
      />
    </FormDialog>
  );
}

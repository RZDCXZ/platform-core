"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createTtsModelAction } from "./action";
import { createTtsModelSchema, type CreateTtsModelSchemaType } from "./schema";

interface CreateTtsModelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTtsModelDialog({
  open,
  onOpenChange,
}: CreateTtsModelDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createTtsModelSchema,
    defaultValues: {
      name: "",
      vendor: "",
      driver: "",
      parameter: "",
      secrets: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () => createTtsModelAction({ ...data, driver: data.driver || "", parameter: data.parameter || "", secrets: data.secrets || "" }),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("声音模型创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateTtsModelSchemaType, {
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
      title="新增声音模型"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="声音模型名"
        placeholder="请输入"
        name="name"
        control={form.control}
        allowClear
      />
      <FormInput
        label="供应商"
        placeholder="请输入"
        name="vendor"
        control={form.control}
        allowClear
      />
    </FormDialog>
  );
}

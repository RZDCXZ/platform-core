"use client";

import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";

import { createVoiceAction } from "./action";
import { createVoiceSchema, type VoiceCreateSchemaType } from "./schema";

interface CreateVoiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateVoiceModal({
  open,
  onOpenChange,
}: CreateVoiceModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createVoiceSchema,
    defaultValues: {
      name: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const response = await createVoiceAction(data);

      if (response.success) {
        toast.success("声音创建成功");
        close(); // 重置表单
        onOpenChange(false); // 关闭弹窗
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof VoiceCreateSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "声音创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="创建声音"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="声音名称"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

"use client";

import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";

import { createPodcastAction } from "./action";
import { createPodcastSchema, type CreatePodcastSchemaType } from "./schema";

interface CreatePodcastModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePodcastModal({
  open,
  onOpenChange,
}: CreatePodcastModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createPodcastSchema,
    defaultValues: {
      title: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const response = await createPodcastAction(data);

      if (response.success) {
        toast.success("播客创建成功");
        close(); // 重置表单
        onOpenChange(false); // 关闭弹窗
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreatePodcastSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "播客创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="新建播客"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="播客标题"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

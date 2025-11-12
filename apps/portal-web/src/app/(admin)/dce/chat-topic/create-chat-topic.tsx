"use client";

import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";

import { createChatTopicAction } from "./action";
import {
  createChatTopicSchema,
  type CreateChatTopicSchemaType,
} from "./schema";

interface CreateChatTopicModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateChatTopicModal({
  open,
  onOpenChange,
}: CreateChatTopicModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createChatTopicSchema,
    defaultValues: {
      title: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const response = await createChatTopicAction(data);

      if (response.success) {
        toast.success("聊天主题创建成功");
        close(); // 重置表单
        onOpenChange(false); // 关闭弹窗
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreateChatTopicSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "聊天主题创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="新建聊天主题"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="聊天主题标题"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

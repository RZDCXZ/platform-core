"use client";

import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormInput } from "@/components/forms/input";

import { createAlbumAction } from "./action";
import {
  createAlbumSchema,
  type CreateAlbumSchemaType,
} from "./schema";

interface CreateAlbumModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateAlbumModal({
  open,
  onOpenChange,
}: CreateAlbumModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createAlbumSchema,
    defaultValues: {
      title: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const response = await createAlbumAction(data);

      if (response.success) {
        toast.success("专辑创建成功");
        close(); // 重置表单
        onOpenChange(false); // 关闭弹窗
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreateAlbumSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "专辑创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="新建专辑"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="title"
        label="专辑名称"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}


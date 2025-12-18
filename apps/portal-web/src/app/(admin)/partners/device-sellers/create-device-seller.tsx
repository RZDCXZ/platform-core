"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createDeviceSellerAction } from "./action";
import { createDeviceSellerSchema } from "./schema";

import type { CreateDeviceSellerSchemaType } from "./schema";

interface CreateDeviceSellerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateDeviceSellerModal({
  open,
  onOpenChange,
}: CreateDeviceSellerModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createDeviceSellerSchema,
    defaultValues: {
      sellerName: "",
    },
    async onSubmit(
      data: CreateDeviceSellerSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createDeviceSellerAction(data);
        if (response.success) {
          toast.success("销售渠道创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateDeviceSellerSchemaType, {
              message: String(value),
            });
          });
        } else {
          toast.error(response.message || "创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="创建销售渠道"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="销售渠道名称"
        name="sellerName"
        placeholder="请输入"
        control={form.control}
      />
    </FormDialog>
  );
}

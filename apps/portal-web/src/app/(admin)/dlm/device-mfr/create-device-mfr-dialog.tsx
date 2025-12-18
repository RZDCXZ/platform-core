"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createManufacturer } from "./action";
import {
  createDeviceMfrSchema,
  type CreateDeviceMfrSchemaType,
} from "./schema";

interface CreateDeviceMfrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateDeviceMfrDialog({
  open,
  onOpenChange,
}: CreateDeviceMfrDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createDeviceMfrSchema,
    defaultValues: {
      mfrName: "",
    },
    async onSubmit(
      data: CreateDeviceMfrSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createManufacturer(data);
        if (response.success) {
          toast.success("制造商创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateDeviceMfrSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "制造商创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="创建制造商"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="mfrName"
        label="制造商名称"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}


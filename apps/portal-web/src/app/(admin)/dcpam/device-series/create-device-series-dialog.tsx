"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createDeviceSeriesAction } from "./action";
import {
  createDeviceSeriesSchema,
  type CreateDeviceSeriesSchemaType,
} from "./schema";

interface CreateDeviceSeriesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateDeviceSeriesDialog({
  open,
  onOpenChange,
}: CreateDeviceSeriesDialogProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createDeviceSeriesSchema,
    defaultValues: {
      seriesName: "",
      bu: "",
    },
    async onSubmit(
      data: CreateDeviceSeriesSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createDeviceSeriesAction(data);
        if (response.success) {
          toast.success("设备系列创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateDeviceSeriesSchemaType, {
              message: value,
            });
          });
        } else {
          toast.error(response.message || "设备系列创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  return (
    <FormDialog
      title="创建设备系列"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="seriesName"
        label="设备系列名称"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        name="bu"
        label="商业单位BU"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

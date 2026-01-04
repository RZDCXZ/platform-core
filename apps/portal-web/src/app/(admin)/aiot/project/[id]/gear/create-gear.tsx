"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";

import { createGearAction } from "./action";
import { createGearSchema, CreateGearSchemaType } from "./schema";
import { useGear } from "./use-gear";

interface CreateGearProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateGearModal({ open, onOpenChange }: CreateGearProps) {
  const { projectId } = useGear();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createGearSchema,
    defaultValues: {
      eid: "",
      sn: "",
    },
    async onSubmit(data: CreateGearSchemaType, { toast, close, setError }) {
      try {
        const response = await createGearAction(projectId, data);
        if (response.success) {
          toast.success("设备创建成功");
          close();
          onOpenChange(false);
        } else {
          if (response.errors) {
            // 处理字段级错误
            let hasFieldError = false;
            Object.entries(response.errors).forEach(([key, value]) => {
              if (key in data) {
                setError(key as keyof CreateGearSchemaType, {
                  message: value,
                });
                hasFieldError = true;
              }
            });
            // 如果没有匹配的字段错误，显示全局错误消息
            if (!hasFieldError) {
              toast.error(response.message || "创建失败");
            }
          } else {
            // 处理全局错误
            toast.error(response.message || "创建失败");
          }
        }
      } catch (error) {
        if (error && typeof error === "object" && "message" in error) {
          toast.error((error as { message: string }).message || "创建失败");
        } else {
          toast.error("网络错误，请重试");
        }
      }
    },
  });

  return (
    <FormDialog
      title="创建设备"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="eid"
        label="EID"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        name="sn"
        label="SN"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}


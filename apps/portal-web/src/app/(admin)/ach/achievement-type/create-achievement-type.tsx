"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createAchievementTypeAction } from "./action";
import {
  createAchievementTypeSchema,
  CreateAchievementTypeSchemaType,
} from "./schema";

interface CreateAchievementTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateAchievementTypeModal({
  open,
  onOpenChange,
}: CreateAchievementTypeProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createAchievementTypeSchema,
    defaultValues: {
      name: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () => createAchievementTypeAction(data),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("成就分类创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateAchievementTypeSchemaType, {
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
      title="创建成就分类"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="成就分类名称"
        control={form.control}
        placeholder="请输入"
        allowClear
      />
    </FormDialog>
  );
}


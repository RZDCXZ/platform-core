"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

import { createAchievementAction } from "./action";
import { createAchievementSchema, CreateAchievementSchemaType } from "./schema";
import { useAchievementConfig } from "./use-achievement-config";

interface CreateAchievementProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateAchievementModal({
  open,
  onOpenChange,
}: CreateAchievementProps) {
  const { achievementTypeOptions } = useAchievementConfig();
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createAchievementSchema,
    defaultValues: {
      name: "",
      achievementTypeId: "",
    },
    async onSubmit(data, { toast, close, setError }) {
      const result = await callActionWithIntercept(
        () => createAchievementAction(data),
        { toast },
      );

      if (!result) return;

      if (result.success) {
        toast.success("成就创建成功");
        close();
        onOpenChange(false);
        return;
      }
      if (result.errors) {
        // 处理字段级错误
        Object.entries(result.errors).forEach(([key, value]) => {
          setError(key as keyof CreateAchievementSchemaType, {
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
      title="创建成就"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="成就名"
        control={form.control}
        placeholder="请输入"
        allowClear
      />

      <FormCombobox
        classNames="border-[0.5px] h-9 text-sm"
        control={form.control}
        name="achievementTypeId"
        options={achievementTypeOptions}
        placeholder="请选择"
        allowClear
        label="成就分类"
        searchAble
        renderValue={(value) =>
          achievementTypeOptions.find((item) => item.value === value)?.origin
            .name
        }
      />
    </FormDialog>
  );
}

"use client";

import { FormDialog, useFormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { CreateAchievementDto } from "@/features/achievement";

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
    async onSubmit(data: CreateAchievementDto, { toast, close, setError }) {
      try {
        const response = await createAchievementAction(data);
        if (response.success) {
          toast.success("成就创建成功");
          close();
          onOpenChange(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateAchievementSchemaType, {
              message: value,
            });
          });
        } else {
          // 处理全局错误
          toast.error(response.message || "操作失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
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

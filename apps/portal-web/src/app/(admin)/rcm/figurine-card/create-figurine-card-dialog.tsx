"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormFigurineSelect } from "@/features/figurine/react/figurine-select";

import { createFigurineCardAction } from "./action";
import {
  createFigurineCardSchema,
  CreateFigurineCardSchemaType,
} from "./schema";
import { useFigurineCard } from "./use-figurine-card";

export function CreateFigurineCardDialog() {
  const { showCreateDialog, setShowCreateDialog } = useFigurineCard();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createFigurineCardSchema,
    defaultValues: {
      code: "",
      figurineId: "",
    },
    async onSubmit(
      data: CreateFigurineCardSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createFigurineCardAction(data);
        if (response.success) {
          toast.success("F卡创建成功");
          close();
          setShowCreateDialog(false);
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateFigurineCardSchemaType, {
              message: value,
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

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setShowCreateDialog(false);
    }
  };

  return (
    <FormDialog
      title="新建F卡"
      open={showCreateDialog}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="code"
        label="code"
        control={form.control}
        placeholder="请输入"
        prefix="FIG -"
        allowClear
      />
      <FormFigurineSelect
        name="figurineId"
        label="小塑像"
        control={form.control}
        placeholder="请选择"
        allowClear
      />
    </FormDialog>
  );
}

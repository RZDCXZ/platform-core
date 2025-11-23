"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormFigurineSelect } from "@/features/figurine";

import { createFcGenRecordAction } from "./action";
import {
  CreateFcGenRecordSchemaType,
  createFcGenRecordSchema,
} from "./schema";

interface CreateFcGenRecordProps {
  onClose: () => void;
  open: boolean;
}

export function CreateFcGenRecord({ onClose, open }: CreateFcGenRecordProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createFcGenRecordSchema,
    defaultValues: {
      quantity: 1,
      figurineId: "",
      description: "",
    },
    async onSubmit(
      data: CreateFcGenRecordSchemaType,
      { toast, close, setError },
    ) {
      try {
        const response = await createFcGenRecordAction(data);
        if (response.success) {
          toast.success("F 卡批量创建成功");
          close();
          onClose();
        } else if (response.errors) {
          // 处理字段级错误
          Object.entries(response.errors).forEach(([key, value]) => {
            setError(key as keyof CreateFcGenRecordSchemaType, {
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

  const handleOpenChange = (_open: boolean) => {
    if (!_open) {
      onClose();
    }
  };

  return (
    <FormDialog
      title="批量创建 F 卡"
      open={open}
      onOpenChange={handleOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormNumberInput
        name="quantity"
        label="数量"
        control={form.control}
        placeholder="请输入"
        min={1}
      />
      <FormFigurineSelect
        name="figurineId"
        label="小塑像"
        control={form.control}
        placeholder="请选择小塑像"
        allowClear
        searchAble
      />

      <FormInput
        name="description"
        label="备注"
        control={form.control}
        placeholder="请输入"
      />
    </FormDialog>
  );
}

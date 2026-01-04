"use client";

import { useFormDialog, FormDialog } from "@/components/dialog/form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { typeOptions } from "@/features/character/dto";
import { callActionWithIntercept } from "@/lib/action";

import { createCharacterAction } from "./action";
import {
  createCharacterSchema,
  type CreateCharacterSchemaType,
} from "./schema";

interface CreateCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCharacterModal({
  open,
  onOpenChange,
}: CreateCharacterModalProps) {
  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: createCharacterSchema,
    defaultValues: {
      name: "",
      type: undefined,
    },
    async onSubmit(
      data: CreateCharacterSchemaType,
      { toast, close, setError },
    ) {
      const response = await callActionWithIntercept(
        () => createCharacterAction(data),
        { toast },
      );

      // 如果返回 null，说明已经被拦截处理了（权限错误或404）
      if (!response) return;

      // 处理成功
      if (response.success) {
        toast.success("角色创建成功");
        close();
        onOpenChange(false);
        return;
      }

      // 处理字段级错误
      if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof CreateCharacterSchemaType, {
            message: value,
          });
        });
        return;
      }

      // 处理其他错误
      toast.error(response.message || "角色创建失败");
    },
  });

  return (
    <FormDialog
      title="新建角色"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        name="name"
        label="角色名"
        control={form.control}
        placeholder="请输入"
      />
      <FormCombobox
        label="角色类型"
        control={form.control}
        name="type"
        options={typeOptions}
        placeholder="请选择"
        allowClear
        placeholderClassName="text-sm"
      />
    </FormDialog>
  );
}

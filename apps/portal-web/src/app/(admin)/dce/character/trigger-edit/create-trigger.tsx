"use client";

import { createTriggerAction } from "@/app/(admin)/dce/character/action";
import {
  editTriggerInfoSchema,
  type EditTriggerInfoSchemaType,
} from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { useTrigger } from "@/app/(admin)/dce/character/use-trigger";
import { FormDialog } from "@/components/dialog/form-dialog/form-dialog";
import { useFormDialog } from "@/components/dialog/form-dialog/use-form-dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { callActionWithIntercept } from "@/lib/action";

interface CreateTriggerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTriggerModal({
  open,
  onOpenChange,
}: CreateTriggerModalProps) {
  const { character } = useCharacter();
  const { setTriggers, triggerOptions } = useTrigger();

  const { form, handleSubmit, isLoading, resetForm } = useFormDialog({
    schema: editTriggerInfoSchema,
    defaultValues: {
      description: "",
      key: "",
      name: "",
      type: undefined,
    },
    deps: [character?.id],
    async onSubmit(data, { toast, close, setError }) {
      if (!character) {
        toast.error("请先选择角色");
        return;
      }

      const response = await callActionWithIntercept(
        () =>
          createTriggerAction({
            ...data,
            target: character.id,
          }),
        { toast },
      );

      if (!response) return;

      if (response.success) {
        toast.success("触发器创建成功");
        setTriggers((pre) => [...pre, response.data!]);
        close();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setError(key as keyof EditTriggerInfoSchemaType, {
            message: value,
          });
        });
      } else {
        toast.error(response.message || "触发器创建失败");
      }
    },
  });

  return (
    <FormDialog
      title="创建触发器"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onReset={resetForm}
    >
      <FormInput
        label="唯一 KEY"
        name="key"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        label="触发器名称"
        name="name"
        control={form.control}
        placeholder="请输入"
      />
      <FormInput
        label="触发器描述"
        name="description"
        control={form.control}
        placeholder="请输入"
      />
      <FormCombobox
        label="触发器类型"
        control={form.control}
        allowClear
        name="type"
        options={triggerOptions}
        placeholder="请输入"
        placeholderClassName="text-sm"
      />
    </FormDialog>
  );
}
